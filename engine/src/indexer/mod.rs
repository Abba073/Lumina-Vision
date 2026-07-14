//! Lumina Vision — Soroban event indexer daemon.
//!
//! Polls the Stellar RPC `getEvents` endpoint in a cursor-resumable loop,
//! parses XDR event envelopes, and persists normalised rows to PostgreSQL.
//!
//! ## Architecture
//! ```text
//! IndexerLoop::run()
//!   └─ fetch_events(rpc_url, cursor, filters) → Vec<RawEvent>
//!       └─ parse_event(raw)  → Option<LuminaEvent>
//!           └─ decode_topics_xdr(xdr_strings) → Vec<String>   ← WAVE GAP
//!               └─ upsert_event(pool, event) → Result<()>
//! ```
//!
//! ## WAVE CONTRIBUTION GAPS
//! The highest-value gap is `decode_topics_xdr()` and `decode_value_xdr()`:
//! implement full XDR decoding using the `stellar-xdr` crate to convert
//! base64-encoded ScVal strings into human-readable topic/value strings.
//!
//! Reference: https://github.com/stellar/rs-stellar-xdr

use serde::{Deserialize, Serialize};

// ─────────────────────────────────────────────────────────────────────────────
// Data models
// ─────────────────────────────────────────────────────────────────────────────

/// Normalised on-chain event stored in PostgreSQL.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LuminaEvent {
    pub id:               String,
    pub ledger:           u32,
    pub ledger_closed_at: String,
    pub contract_id:      String,
    /// Decoded topic strings (e.g. `["transfer", "GABC...", "GDEF..."]`)
    /// WAVE GAP: populated by decode_topics_xdr() when implemented.
    pub topics:           Vec<String>,
    /// Decoded value string (e.g. "1000000000" stroops = 100 USDC)
    /// WAVE GAP: populated by decode_value_xdr() when implemented.
    pub value:            String,
    /// Raw base64-encoded XDR topic strings as returned by RPC
    pub topics_xdr:       Vec<String>,
    /// Raw base64-encoded XDR value
    pub value_xdr:        String,
    /// Inferred event type tag (first topic, if it's a Symbol ScVal)
    pub event_type:       Option<String>,
}

/// Raw event as returned by Stellar RPC `getEvents`.
#[derive(Debug, Deserialize)]
pub struct RawEvent {
    pub id: String,
    pub ledger: u32,
    #[serde(rename = "ledgerClosedAt")]
    pub ledger_closed_at: String,
    #[serde(rename = "contractId")]
    pub contract_id: String,
    /// Array of base64-encoded XDR ScVal topics
    #[serde(rename = "topic")]
    pub topics_xdr: Vec<String>,
    pub value: RawEventValue,
}

#[derive(Debug, Deserialize)]
pub struct RawEventValue {
    pub xdr: String,
}

#[derive(Debug, Deserialize)]
pub struct GetEventsResponse {
    pub result: GetEventsResult,
}

#[derive(Debug, Deserialize)]
pub struct GetEventsResult {
    pub events: Vec<RawEvent>,
    pub cursor: Option<String>,
}

/// Filter applied to `getEvents` RPC calls.
#[derive(Debug, Default, Serialize)]
pub struct EventFilter {
    pub contract_ids: Vec<String>,
    pub topics:       Vec<Vec<String>>,
}

// ─────────────────────────────────────────────────────────────────────────────
// XDR decoding
// ─────────────────────────────────────────────────────────────────────────────

/// Decode a base64-encoded XDR ScVal topic string to a human-readable representation.
///
/// ## Real implementation (WAVE CONTRIBUTION GAP)
///
/// ```rust
/// use stellar_xdr::curr::{ScVal, ReadXdr};
///
/// pub fn decode_topic_xdr(xdr_b64: &str) -> String {
///     let bytes = base64::decode(xdr_b64).unwrap_or_default();
///     match ScVal::from_xdr(&bytes, stellar_xdr::curr::Limits::none()) {
///         Ok(ScVal::Symbol(sym))  => sym.to_string(),
///         Ok(ScVal::Address(addr)) => format!("{}", addr),
///         Ok(ScVal::I128(parts))  => format!("{}", i128::from(parts)),
///         Ok(ScVal::String(s))    => s.to_string(),
///         Ok(other)               => format!("{:?}", other),
///         Err(_)                  => format!("[xdr_err: {}]", &xdr_b64[..8.min(xdr_b64.len())]),
///     }
/// }
/// ```
///
/// Add to Cargo.toml:
///   stellar-xdr = { version = "21.0.0", features = ["curr"] }
///   base64 = "0.22"
pub fn decode_topic_xdr(xdr_b64: &str) -> String {
    // WAVE CONTRIBUTION GAP — heuristic stub: return first 12 chars of XDR as placeholder
    if xdr_b64.is_empty() {
        return String::new();
    }
    format!("[xdr:{}...]", &xdr_b64[..xdr_b64.len().min(12)])
}

/// Decode a base64-encoded XDR ScVal value to a string representation.
/// Same real implementation pattern as `decode_topic_xdr`.
pub fn decode_value_xdr(xdr_b64: &str) -> String {
    decode_topic_xdr(xdr_b64)
}

/// Infer the event type from the first topic (typically a Symbol ScVal like "transfer").
pub fn infer_event_type(topics: &[String]) -> Option<String> {
    topics.first().map(|t| {
        // Strip the XDR placeholder wrapper added by our stub
        t.trim_start_matches("[xdr:").trim_end_matches("...]").to_string()
    })
}

// ─────────────────────────────────────────────────────────────────────────────
// Parsing
// ─────────────────────────────────────────────────────────────────────────────

/// Parse a raw RPC event into a normalised LuminaEvent.
pub fn parse_event(raw: RawEvent) -> Option<LuminaEvent> {
    // Skip events with no contract ID (Stellar classic operations have no contract)
    if raw.contract_id.is_empty() { return None; }

    let decoded_topics: Vec<String> = raw.topics_xdr
        .iter()
        .map(|xdr| decode_topic_xdr(xdr))
        .collect();

    let decoded_value = decode_value_xdr(&raw.value.xdr);
    let event_type    = infer_event_type(&decoded_topics);

    Some(LuminaEvent {
        id:               raw.id,
        ledger:           raw.ledger,
        ledger_closed_at: raw.ledger_closed_at,
        contract_id:      raw.contract_id,
        topics:           decoded_topics,
        value:            decoded_value,
        topics_xdr:       raw.topics_xdr,
        value_xdr:        raw.value.xdr,
        event_type,
    })
}

// ─────────────────────────────────────────────────────────────────────────────
// Indexer loop
// ─────────────────────────────────────────────────────────────────────────────

/// Fetch a batch of events from the Stellar RPC `getEvents` endpoint.
///
/// ## Real implementation
/// POST to `{rpc_url}` with:
/// ```json
/// {
///   "jsonrpc": "2.0",
///   "id": 1,
///   "method": "getEvents",
///   "params": {
///     "startLedger": <ledger_from_cursor>,
///     "filters": [{ "type": "contract", "contractIds": [...], "topics": [[...]] }],
///     "pagination": { "limit": 200, "cursor": "<cursor>" }
///   }
/// }
/// ```
///
/// Returns up to 200 events per call. Store the `cursor` from the response
/// for the next call to resume without gaps.
pub async fn fetch_events(
    rpc_url: &str,
    cursor: Option<&str>,
    filters: &EventFilter,
    limit: u32,
) -> Result<(Vec<RawEvent>, Option<String>), String> {
    let start_ledger = cursor.map(|_| 0u32).unwrap_or(51_000_000);

    let body = serde_json::json!({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getEvents",
        "params": {
            "startLedger": start_ledger,
            "filters": [{
                "type": "contract",
                "contractIds": filters.contract_ids,
                "topics": filters.topics,
            }],
            "pagination": {
                "limit": limit,
                "cursor": cursor,
            }
        }
    });

    // WAVE CONTRIBUTION GAP: uncomment and complete the HTTP call
    // let client = reqwest::Client::new();
    // let resp: GetEventsResponse = client
    //     .post(rpc_url)
    //     .json(&body)
    //     .send()
    //     .await
    //     .map_err(|e| e.to_string())?
    //     .json()
    //     .await
    //     .map_err(|e| e.to_string())?;
    // Ok((resp.result.events, resp.result.cursor))

    let _ = (rpc_url, body);
    Ok((vec![], None))   // stub
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_skips_no_contract() {
        let raw = RawEvent {
            id: "1-0".into(), ledger: 1000,
            ledger_closed_at: "2026-01-01T00:00:00Z".into(),
            contract_id: String::new(),
            topics_xdr: vec![],
            value: RawEventValue { xdr: String::new() },
        };
        assert!(parse_event(raw).is_none());
    }

    #[test]
    fn parse_creates_event_with_contract() {
        let raw = RawEvent {
            id: "51000000-1".into(), ledger: 51_000_000,
            ledger_closed_at: "2026-05-01T12:00:00Z".into(),
            contract_id: "CAQKFQXW".into(),
            topics_xdr: vec!["AAAAAA==".into()],
            value: RawEventValue { xdr: "AAAAAA==".into() },
        };
        let ev = parse_event(raw).expect("should parse");
        assert_eq!(ev.contract_id, "CAQKFQXW");
        assert_eq!(ev.ledger, 51_000_000);
        assert_eq!(ev.topics_xdr.len(), 1);
    }
}
