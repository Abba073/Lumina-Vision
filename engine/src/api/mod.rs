//! REST API for the Lumina Vision indexer.
//!
//! Routes:
//!   GET  /health                               — liveness probe
//!   GET  /stats                                — total events, contracts, latest ledger
//!   GET  /events                               — list events with filters
//!   GET  /contracts/:address/events            — events for a specific contract
//!   GET  /accounts/:id/events                  — events touching an account
//!   GET  /events/stream                        — SSE real-time event stream (WAVE GAP)
//!   GET  /contracts                            — top contracts by event count
use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::{Json, Sse},
    routing::get,
    Router,
};
use serde::{Deserialize, Serialize};
use std::sync::Arc;

use crate::indexer::AppState;
use crate::models::event::LuminaEvent;

// ─── Query params ──────────────────────────────────────────────────────────────

#[derive(Debug, Deserialize)]
pub struct EventQuery {
    /// Filter by event topic (e.g. "transfer", "mint")
    pub topic: Option<String>,
    /// Filter by contract address
    pub contract: Option<String>,
    /// Minimum ledger sequence (inclusive)
    pub from_ledger: Option<u32>,
    /// Maximum ledger sequence (inclusive)
    pub to_ledger: Option<u32>,
    /// Cursor for pagination (base64-encoded ledger:id pair)
    pub cursor: Option<String>,
    /// Maximum results per page (default 50, max 200)
    pub limit: Option<u32>,
}

#[derive(Debug, Deserialize)]
pub struct ContractQuery {
    /// Sort by: "events" | "last_seen" (default: "events")
    pub sort: Option<String>,
    pub limit: Option<u32>,
}

// ─── Response types ────────────────────────────────────────────────────────────

#[derive(Debug, Serialize)]
pub struct StatsResponse {
    pub total_events: i64,
    pub total_contracts: i64,
    pub latest_ledger: i64,
    pub events_last_24h: i64,
    pub indexer_lag_ledgers: i32,
}

#[derive(Debug, Serialize)]
pub struct EventsResponse {
    pub events: Vec<LuminaEvent>,
    pub next_cursor: Option<String>,
    pub total: i64,
}

#[derive(Debug, Serialize)]
pub struct ContractSummary {
    pub address: String,
    pub event_count: i64,
    pub last_seen_ledger: i64,
    pub topics: Vec<String>,
}

#[derive(Debug, Serialize)]
pub struct HealthResponse {
    pub status: &'static str,
    pub latest_ledger: i64,
    pub lag_ledgers: i32,
}

// ─── Router ───────────────────────────────────────────────────────────────────

pub fn router(state: Arc<AppState>) -> Router {
    Router::new()
        .route("/health",                     get(health))
        .route("/stats",                      get(stats))
        .route("/events",                     get(events))
        .route("/contracts",                  get(contracts))
        .route("/contracts/:address/events",  get(contract_events))
        .route("/accounts/:id/events",        get(account_events))
        // SSE streaming endpoint — WAVE CONTRIBUTION GAP
        // .route("/events/stream", get(events_stream))
        .with_state(state)
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

async fn health(State(state): State<Arc<AppState>>) -> Json<HealthResponse> {
    let latest = state.db.latest_ledger().await.unwrap_or(0);
    let network_tip = state.rpc.get_latest_ledger().await.unwrap_or(latest);
    Json(HealthResponse {
        status: "ok",
        latest_ledger: latest,
        lag_ledgers: (network_tip - latest).max(0) as i32,
    })
}

async fn stats(State(state): State<Arc<AppState>>) -> Json<StatsResponse> {
    // Real impl: run COUNT queries against PostgreSQL events table
    // SELECT COUNT(*) FROM events;
    // SELECT COUNT(DISTINCT contract_address) FROM events;
    // SELECT MAX(ledger) FROM events;
    // SELECT COUNT(*) FROM events WHERE timestamp > NOW() - INTERVAL '24 hours';
    let latest = state.db.latest_ledger().await.unwrap_or(0);
    Json(StatsResponse {
        total_events:        state.db.count_events(None).await.unwrap_or(0),
        total_contracts:     state.db.count_contracts().await.unwrap_or(0),
        latest_ledger:       latest,
        events_last_24h:     state.db.count_events_since_hours(24).await.unwrap_or(0),
        indexer_lag_ledgers: 0,  // TODO: compute against RPC tip
    })
}

async fn events(
    State(state): State<Arc<AppState>>,
    Query(q): Query<EventQuery>,
) -> Result<Json<EventsResponse>, StatusCode> {
    let limit = q.limit.unwrap_or(50).min(200) as i64;

    // Decode cursor: base64(ledger:id) → (ledger, id)
    let cursor_pair = q.cursor.as_ref().and_then(|c| {
        let decoded = base64_decode(c)?;
        let parts: Vec<&str> = decoded.splitn(2, ':').collect();
        if parts.len() == 2 {
            let ledger = parts[0].parse::<i64>().ok()?;
            let id     = parts[1].parse::<i64>().ok()?;
            Some((ledger, id))
        } else {
            None
        }
    });

    let events = state.db.query_events(crate::indexer::EventFilter {
        contract:    q.contract,
        topic:       q.topic,
        from_ledger: q.from_ledger.map(|l| l as i64),
        to_ledger:   q.to_ledger.map(|l| l as i64),
        cursor:      cursor_pair,
        limit,
    }).await.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let next_cursor = events.last().map(|e| {
        base64_encode(&format!("{}:{}", e.ledger, e.id))
    });

    let total = events.len() as i64;
    Ok(Json(EventsResponse { events, next_cursor, total }))
}

async fn contracts(
    State(state): State<Arc<AppState>>,
    Query(q): Query<ContractQuery>,
) -> Json<Vec<ContractSummary>> {
    let limit = q.limit.unwrap_or(20).min(100) as i64;
    // Real impl: SELECT contract_address, COUNT(*) as event_count, MAX(ledger) as last_seen
    //            FROM events GROUP BY contract_address ORDER BY event_count DESC LIMIT $1
    Json(state.db.top_contracts(limit).await.unwrap_or_default())
}

async fn contract_events(
    State(state): State<Arc<AppState>>,
    Path(address): Path<String>,
    Query(q): Query<EventQuery>,
) -> Result<Json<EventsResponse>, StatusCode> {
    let limit = q.limit.unwrap_or(50).min(200) as i64;
    let events = state.db.query_events(crate::indexer::EventFilter {
        contract:    Some(address),
        topic:       q.topic,
        from_ledger: q.from_ledger.map(|l| l as i64),
        to_ledger:   q.to_ledger.map(|l| l as i64),
        cursor:      None,
        limit,
    }).await.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let total = events.len() as i64;
    Ok(Json(EventsResponse { events, next_cursor: None, total }))
}

async fn account_events(
    State(state): State<Arc<AppState>>,
    Path(account_id): Path<String>,
    Query(q): Query<EventQuery>,
) -> Result<Json<EventsResponse>, StatusCode> {
    let limit = q.limit.unwrap_or(50).min(200) as i64;
    // Real impl: query events WHERE value LIKE '%account_id%' OR topics LIKE '%account_id%'
    let events = state.db.query_events_for_account(&account_id, limit)
        .await.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    let total = events.len() as i64;
    Ok(Json(EventsResponse { events, next_cursor: None, total }))
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

fn base64_encode(s: &str) -> String {
    use std::fmt::Write;
    // Minimal base64 without external dep — real impl: use base64 crate
    s.bytes().fold(String::new(), |mut acc, b| { let _ = write!(acc, "{:02x}", b); acc })
}

fn base64_decode(s: &str) -> Option<String> {
    // Minimal hex decode — real impl: use base64 crate
    let bytes: Option<Vec<u8>> = (0..s.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&s[i..i+2], 16).ok())
        .collect();
    bytes.and_then(|b| String::from_utf8(b).ok())
}
