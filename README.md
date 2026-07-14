<p align="center">
  <a href="https://www.drips.network/wave"><img src="https://img.shields.io/badge/Drips%20Wave-Stellar%20Ecosystem-blueviolet?style=flat-square" alt="Drips Wave" /></a>
  <a href="https://opensource.org/licenses/Apache-2.0"><img src="https://img.shields.io/badge/License-Apache%202.0-blue?style=flat-square" alt="License" /></a>
  <a href="https://stellar.org"><img src="https://img.shields.io/badge/Ecosystem-Stellar%20%2F%20Soroban-black?style=flat-square&logo=stellar" alt="Stellar" /></a>
  <a href="https://github.com/lumina-vision"><img src="https://img.shields.io/badge/GitHub-lumina--vision-181717?style=flat-square&logo=github" alt="GitHub" /></a>
</p>

<h1 align="center">📊 Lumina</h1>
<h3 align="center">Data Indexing & Query Infrastructure for Stellar / Soroban</h3>

<p align="center">
  <em>Ingest raw Soroban events, normalize them into PostgreSQL, and serve them over a REST API (with GraphQL planned) — a reusable data layer instead of every app rebuilding its own indexer.</em>
</p>

<p align="center">
  <strong>Status: early-stage, single-repo monorepo · REST routes scaffolded, GraphQL and streaming are open Wave tasks</strong>
</p>

---

## Table of Contents

1. [Why Lumina](#why-lumina)
2. [Monorepo Layout](#monorepo-layout)
3. [Architecture](#architecture)
4. [Quick Start](#quick-start)
5. [Engine — Indexer Daemon + API Server](#engine--indexer-daemon--api-server)
6. [Contracts — Fixture / Benchmark Contracts](#contracts--fixture--benchmark-contracts)
7. [Frontend — On-Chain Explorer](#frontend--on-chain-explorer)
8. [Docs — API Reference & Query Cookbook](#docs--api-reference--query-cookbook)
9. [Drips Wave — Contributing & Earning Points](#drips-wave--contributing--earning-points)
10. [Project Status & Roadmap](#project-status--roadmap)
11. [Community & Support](#community--support)
12. [License](#license)

---

## Why Lumina

Stellar/Soroban RPC nodes are built for submitting and reading individual transactions, not for the kind of ad-hoc, historical, or aggregate queries that DeFi dashboards, RWA trackers, and analytics tools actually need. Every team that wants "show me all transfer events for this contract over the last 30 days" ends up writing their own XDR parser and ingestion pipeline.

**Lumina's approach**: a Rust daemon polls the Stellar RPC `getEvents` endpoint, parses the event envelopes, and persists normalized rows to PostgreSQL, then serves them over a REST API (with a GraphQL layer planned). It's meant to be the shared data layer other Stellar Wave projects — like the contracts in [Cascade Network](https://github.com/cascade-network) or [Covenant Finance](https://github.com/covenant-finance) — could eventually plug into for event tracking, rather than each project building its own.

| Problem | Lumina's Approach |
|---|---|
| Raw XDR event parsing is complex and easy to get wrong | A dedicated normalization pipeline into PostgreSQL |
| RPC nodes aren't built for ad-hoc historical queries | A queryable REST API over indexed event data, with cursor-based pagination |
| No standard way to track RWA / SAC token transfers | A purpose-built token-transfer tracker (planned — see roadmap) |
| Every app re-implements the same ingestion layer | One shared indexer other Wave projects can integrate with |

This is a Wave-5 Stellar ecosystem project: an early-stage scaffold, not a running production indexer. There's no live mainnet ingestion, no measured query latency, and no other projects currently integrating with it — see [Project Status & Roadmap](#project-status--roadmap) for what's actually implemented versus open.

---

## Monorepo Layout

Consolidated from four separate repos (`lumina-vision-app`, `lumina-vision-engine`, `lumina-vision-fixtures`, `lumina-vision-docs`) into one. Lumina doesn't have a standalone client SDK — the engine's REST/GraphQL API is the integration point — so this monorepo uses `engine/` as the dedicated backend folder alongside the usual `frontend/`, `contracts/`, `docs/`:

```
lumina-vision/
├── frontend/      # React + Vite on-chain explorer (formerly lumina-vision-app)
├── engine/        # Rust indexer daemon + REST/GraphQL API server (formerly lumina-vision-engine)
├── contracts/     # Event-emitting fixture/benchmark contracts (formerly lumina-vision-fixtures)
├── docs/          # Docusaurus API reference & query cookbook (formerly lumina-vision-docs)
├── WAVE_TASKS.md  # Point-weighted task backlog for Drips Wave contributors
├── WAVE_ISSUES.md # Full issue specs, organized by component
└── .github/       # Issue templates, PR template, per-component CI workflows
```

Each component keeps its own `package.json`/`Cargo.toml` and builds independently. CI runs per-component, scoped by path.

---

## Architecture

```mermaid
graph TD
    subgraph "Data Ingestion Layer"
        RPC[Stellar RPC · getEvents] -- "XDR stream" --> Engine[engine/]
        Engine -- "Parse & Normalize" --> PG[(PostgreSQL)]
        Fixtures[contracts/] -- "Emits known test events" --> Engine
    end

    subgraph "Data API Layer"
        PG -- "REST handlers" --> REST[REST API · Axum]
        PG -. "planned" .-> GQL[GraphQL — open Wave task]
    end

    subgraph "Consumer Applications"
        REST --> Explorer[frontend/]
        REST --> Other[Other Wave projects, future]
    end

    subgraph "Developer Tools"
        Docs[docs/] -- "API reference" --> REST
    end
```

---

## Quick Start

### Prerequisites
- Rust 1.75+ with the `wasm32-unknown-unknown` target (for the fixture contracts)
- Stellar CLI 21+
- PostgreSQL 15+
- Node.js 18+ (for the frontend and docs)

### Clone the monorepo

```bash
git clone https://github.com/lumina-vision/lumina-vision.git
cd lumina-vision
```

### Run the engine

```bash
cd engine
cp .env.example .env   # set DATABASE_URL, RPC endpoint, etc.
cargo run
# REST API on :4000, indexer runs alongside
```

### Query the REST API

These routes are wired up in `engine/src/api/mod.rs` today:

```bash
curl http://localhost:4000/health
curl http://localhost:4000/stats
curl "http://localhost:4000/events?contract=CDA...&from_ledger=500000&limit=50"
curl "http://localhost:4000/contracts/CDA.../events"
curl "http://localhost:4000/accounts/GABC.../events"
```

GraphQL and a real-time SSE event stream are **not implemented yet** — they're explicitly marked as open contribution gaps in the source (`events/stream` is commented out in the router with a `WAVE GAP` note) and tracked as High-complexity tasks in `WAVE_TASKS.md`.

### Build & test the fixture contracts

```bash
cd contracts
rustup target add wasm32-unknown-unknown
cargo test
cargo build --target wasm32-unknown-unknown --release
```

### Run the explorer frontend

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

---

## Engine — Indexer Daemon + API Server

`engine/` — Rust · PostgreSQL · Axum

The indexing core. Polls the Stellar RPC `getEvents` endpoint, parses event envelopes, and persists normalized rows to PostgreSQL.

**Implemented (scaffolded) today:**
- REST routes: `/health`, `/stats`, `/events`, `/contracts`, `/contracts/:address/events`, `/accounts/:id/events`
- Cursor-based pagination on `/events`
- A `models::event::LuminaEvent` schema and an `indexer` module with the ingestion loop structure

**Open / planned (see `WAVE_TASKS.md`):**
- Full XDR event envelope parsing using `stellar-xdr` (currently a stub the real parsing logic needs to fill in)
- GraphQL API with cursor-based pagination
- Real-time SSE event stream (`/events/stream` — currently commented out)
- Redis-backed BullMQ-style job queue for ingestion
- Prometheus `/metrics` endpoint for indexer lag
- RWA / SAC token transfer tracker (Mint/Transfer/Burn)

---

## Contracts — Fixture / Benchmark Contracts

`contracts/` — Rust · Soroban SDK

Soroban contracts that emit known, predictable events — the ground truth the engine is validated against. If the engine misses an event type, CI should fail.

- `event_emitter` — single, double, and triple-topic event variants
- `rwa_token` — a SAC-style contract emitting Mint / Transfer / Burn events

Each contract compiles to an independent WASM module. Run `cargo clippy -- -D warnings` before opening a PR.

---

## Frontend — On-Chain Explorer

`frontend/` — React 18 · TypeScript · Vite · Tailwind

The explorer UI for Lumina: search a contract, account, or event topic and see a filterable feed of indexed activity, backed by the engine's REST API.

Planned features (check `WAVE_TASKS.md` for current implementation status of each):
- Global search across contracts, accounts, and event topics
- Event search interface with a filter sidebar and pagination
- RWA token explorer (TVL / volume / holder count), once the token tracker lands in the engine

---

## Docs — API Reference & Query Cookbook

`docs/` — Docusaurus 3 · Markdown

Planned content: a full REST (and eventually GraphQL) API reference with example queries, and a query cookbook for common patterns (recent events for a contract, account activity, token transfers).

---

## Drips Wave — Contributing & Earning Points

Lumina participates in the **Stellar Drips Wave** program ([drips.network/wave](https://www.drips.network/wave)). Contributors pick up point-weighted tasks and earn rewards on merge.

**Point values:** 🟢 Trivial — 100 · 🟡 Medium — 150 · 🔴 High — 200

Full backlog: [`WAVE_TASKS.md`](./WAVE_TASKS.md) and [`WAVE_ISSUES.md`](./WAVE_ISSUES.md) (organized by `engine`, `frontend`, `contracts`, `docs`).

**How to contribute:**
1. Browse open tasks in `WAVE_TASKS.md` / `WAVE_ISSUES.md` — the XDR parsing, GraphQL API, and SSE stream gaps are good high-value starting points
2. Apply at [drips.network/wave](https://www.drips.network/wave) with your GitHub account
3. Fork, branch, implement, open a PR referencing the issue
4. Earn points once merged

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).

---

## Project Status & Roadmap

**Honest current status:** every task in `WAVE_TASKS.md` is currently marked **Open**. The REST router and database query plumbing exist; full XDR parsing, GraphQL, real-time streaming, and the RWA tracker are not yet built. There's no mainnet ingestion running and no measured performance numbers to report.

**Now (scaffolded, open for contribution):**
- REST API routes wired to PostgreSQL queries in `engine/`
- Fixture contracts (`event_emitter`, `rwa_token`) in `contracts/`
- Explorer shell with routing in `frontend/`
- Docs site scaffold in `docs/`

**Next:**
- Implement full XDR event envelope parsing
- Build the GraphQL API and the SSE real-time stream
- Build the RWA/SAC token transfer tracker
- Wire the explorer's search and filter UI to live engine data

**Later / vision:**
- Multi-network support (testnet, futurenet, mainnet)
- A query cookbook and integration guide for other Stellar Wave projects to consume Lumina as their events backend
- Webhook delivery for downstream alerting

---

## Community & Support

- **Issues** — [GitHub Issues](https://github.com/lumina-vision/lumina-vision/issues)
- **Discussions** — GitHub Discussions for questions and design conversations
- **Contributing** — [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- **Code of Conduct** — [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
- **Security** — [`SECURITY.md`](./SECURITY.md)
- **Maintainer** — [@phantomcall](https://github.com/phantomcall)

---

## License

Distributed under the **Apache License 2.0**. See [`LICENSE`](./LICENSE) for details.

<p align="center">
  <strong>📊 A shared data layer for the Stellar Wave ecosystem.</strong>
</p>
