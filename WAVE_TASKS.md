# Lumina — Drips Wave 5 Task Backlog

Welcome to the Lumina Drips Wave task backlog! Optimize indexer intelligence for Stellar network developers.

---

## 🟢 Trivial Tasks (100 Points)

### SIX-T01: Real-Time Indexing Status Indicators
* **Description:** Create a small visual component showing ledger height indexing status and round-trip ping time.
* **Complexity:** Trivial (100 pts)
* **Status:** Open 🚀
* **Files to Edit:**
  * `frontend/src/components/StatusIndicator.tsx`
  * `frontend/src/App.tsx`

---

## 🟡 Medium Tasks (150 Points)

### SIX-M01: PostgreSQL Batch-Upsert Optimization
* **Description:** Upgrade event storage queries to perform bulk upserts using transaction scopes, mitigating indexing delays.
* **Complexity:** Medium (150 pts)
* **Status:** Open 🚀
* **Files to Edit:**
  * `engine/src/database/postgres.ts`
* **Acceptance Criteria:**
  * Speeds up bulk indexing throughput by at least 40% on historical scans.

---

## 🔴 High Tasks (200 Points)

### SIX-H01: Real-Time GraphQL Subscription Handlers
* **Description:** Build standard WebSocket-based Apollo subscriptions to let clients subscribe to smart contract events in real-time.
* **Complexity:** High (200 pts)
* **Status:** Open 🚀
* **Files to Edit:**
  * `engine/src/api/graphql.ts`
  * `engine/src/api/resolvers.ts`
* **Acceptance Criteria:**
  * Clients receive real-time updates as soon as the indexer parses a matching transaction.
