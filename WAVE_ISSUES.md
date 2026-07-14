# Lumina — Wave Program Issues

All issues below should be created in their respective repos and labelled `Stellar Wave`.

---

## engine (indexer backend)

### [HIGH] Implement Soroban event ingestion from Stellar RPC
Subscribe to `getEvents` RPC endpoint, parse XDR event envelopes, and write
normalised rows to PostgreSQL. Must handle pagination and cursor tracking for
resumable ingestion.
**Complexity:** High | **Points:** 200

### [HIGH] Build GraphQL API — events, accounts, contracts queries
Implement Apollo Server with resolvers for `events(filter)`, `account(id)`,
`contract(address)` queries backed by the PostgreSQL schema.
**Complexity:** High | **Points:** 200

### [HIGH] Payment operation indexer (classic Stellar payments + path payments)
Extend the daemon to ingest `payment`, `pathPayment`, and `changeTrust`
operations alongside Soroban events.
**Complexity:** High | **Points:** 200

### [HIGH] RWA token transfer tracker
Detect SAC-compatible token contracts and index Transfer / Mint / Burn events
with amount, asset code, and counterparty fields.
**Complexity:** High | **Points:** 200

### [MEDIUM] REST endpoint — GET /events with query params
Expose a REST alternative to GraphQL for integrators preferring HTTP JSON.
Supports `contract`, `topic`, `account`, `from_ledger`, `to_ledger` params.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Cursor-based pagination for all list endpoints
Replace offset pagination with stable ledger-sequence cursors for both GraphQL
and REST to support real-time dashboards.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Redis-backed job queue for async indexing tasks
Move heavy re-index jobs off the hot path using BullMQ; expose job status via
GET /jobs/:id.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Health check and metrics endpoint (Prometheus)
Expose /health and /metrics for indexer lag, ingestion rate, and queue depth.
**Complexity:** Medium | **Points:** 150

### [TRIVIAL] Add OpenAPI 3.1 spec for REST endpoints
Auto-generate spec from route definitions; serve Swagger UI at /docs.
**Complexity:** Trivial | **Points:** 100

### [TRIVIAL] Write Docker Compose file for local dev (Postgres + Redis + engine)
Single `docker compose up` should start all dependencies for contributors.
**Complexity:** Trivial | **Points:** 100

---

## frontend

### [HIGH] Event search interface with filter sidebar
Filter by contract address, topic, account, ledger range. Results update live.
**Complexity:** High | **Points:** 200

### [HIGH] Contract activity page — timeline of all events for a given contract
Shows event history, call volume chart, unique callers over time.
**Complexity:** High | **Points:** 200

### [HIGH] RWA token explorer — list all tracked RWA tokens with holders and volume
Table view with search, sort by TVL / transfer volume / holder count.
**Complexity:** High | **Points:** 200

### [MEDIUM] Account page — full activity feed for a Stellar account
Payments in/out, contract invocations, token transfers in chronological order.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Freighter wallet connect — show personalised activity on login
Connect Freighter and show the logged-in account's event feed on the homepage.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] CSV export for any event query result
Download button on all list views that exports current filtered results as CSV.
**Complexity:** Medium | **Points:** 150

### [TRIVIAL] Responsive mobile layout audit and fixes
Ensure all pages render correctly on 375px viewport (iPhone SE baseline).
**Complexity:** Trivial | **Points:** 100

### [TRIVIAL] Add loading skeleton components to all data tables
Replace blank states with shimmer skeletons while GraphQL queries resolve.
**Complexity:** Trivial | **Points:** 100

---

## contracts

### [HIGH] Implement event_emitter contract with multi-topic event variants
Emits events with 1, 2, 3, and 4 topics to test all XDR parsing branches in
the engine.
**Complexity:** High | **Points:** 200

### [HIGH] Implement rwa_token contract (SAC-compatible with Transfer/Mint/Burn)
Full token contract emitting standard events; used to validate the RWA tracker.
**Complexity:** High | **Points:** 200

### [MEDIUM] CI pipeline — deploy fixtures to local testnet and assert indexer picks them up
GitHub Actions workflow: build → deploy → trigger events → poll engine API →
assert events present.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Add fuzz harnesses for event_emitter
Soroban-compatible fuzz entry points to uncover unexpected XDR encoding edge cases.
**Complexity:** Medium | **Points:** 150

### [TRIVIAL] Add inline code comments explaining each event topic structure
Each emitted event should have a comment explaining its topic/data encoding.
**Complexity:** Trivial | **Points:** 100

---

## docs

### [MEDIUM] Write GraphQL API reference with example queries
Cover all root queries with input types, return types, and cURL + JS examples.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Write integration guide: adding Lumina to a Soroban dApp
Step-by-step tutorial for a DeFi protocol team connecting their frontend to the
Lumina GraphQL API.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Write integration guide: Lumina + Sentinel
Show how to query indexed contract addresses and feed them into a Sentinel
scan — cross-project integration.
**Complexity:** Medium | **Points:** 150

### [TRIVIAL] Write query cookbook — 10 common event queries with examples
"Get all transfers for token X", "Get all contracts deployed this week", etc.
**Complexity:** Trivial | **Points:** 100

### [TRIVIAL] Translate getting-started guide to Portuguese
LATAM developer community priority; Portuguese for Brazilian Stellar builders.
**Complexity:** Trivial | **Points:** 100

### [TRIVIAL] Add Docusaurus site config and deploy to GitHub Pages
Configure docusaurus.config.js and add a GitHub Actions deploy workflow.
**Complexity:** Trivial | **Points:** 100

---

## Additional improvement issues (repo health)

Use the `Stellar Wave` label and pick a complexity label when filing on GitHub.

### [TRIVIAL] Point navbar “home” at a real doc route instead of `/`
`docusaurus build` reports pervasive broken links to `/` and `/pt/`; set `navbar` `logo.href` / `items` to `/api/overview` (or a dedicated `intro` page) for each locale.
**Complexity:** Trivial | **Points:** 100

### [MEDIUM] Expand `dapp-integration.md` beyond the placeholder stub
The stub unblocks the sidebar and quickstart links; replace with the full integration narrative from the Wave backlog.
**Complexity:** Medium | **Points:** 150

### [MEDIUM] Consider `sqlx` offline mode or CI `DATABASE_URL` for optional macro verification
The engine now uses runtime SQL strings for contributor-friendly `cargo build`; reintroduce compile-time checked queries in CI if you want schema drift detection.
**Complexity:** Medium | **Points:** 150
