---
id: graphql-cookbook
title: GraphQL Query Cookbook
sidebar_label: GraphQL Cookbook
---

# GraphQL Query Cookbook

Ten common patterns for querying Lumina's GraphQL API.

## Connection

```bash
# Testnet
https://lumina-testnet.example.com/graphql
```

## 1. Latest events (any contract)

```graphql
query LatestEvents {
  events(limit: 20, orderBy: LEDGER_DESC) {
    id
    ledger
    contract
    topics
    value
    timestamp
  }
}
```

## 2. Events for a specific contract

```graphql
query ContractEvents($contract: String!) {
  events(filter: { contract: $contract }, limit: 50, orderBy: LEDGER_DESC) {
    id ledger topics value timestamp
  }
}
```
Variables: `{ "contract": "CAQK...RWA1" }`

## 3. Transfer events only

```graphql
query TransferEvents($contract: String!) {
  events(filter: { contract: $contract, topic: "transfer" }) {
    id ledger value timestamp
  }
}
```

## 4. Account activity feed

```graphql
query AccountFeed($account: String!) {
  accountEvents(account: $account, limit: 50) {
    id contract topics value ledger timestamp
  }
}
```

## 5. Contract event volume over time

```graphql
query DailyVolume($contract: String!) {
  eventStats(contract: $contract, bucket: DAY, limit: 30) {
    date
    count
    uniqueTopics
  }
}
```

## 6. Top contracts by event count

```graphql
query TopContracts {
  topContracts(limit: 10, metric: EVENT_COUNT) {
    contract
    eventCount
    lastActive
  }
}
```

## 7. RWA token holders

```graphql
query TokenHolders($contract: String!) {
  tokenHolders(contract: $contract, orderBy: BALANCE_DESC) {
    account
    balance
    lastTransfer
  }
}
```

## 8. Cross-contract event correlation (Lumina + Sentinel)

```graphql
# Find contracts that emitted events AND have SG-002 findings
query SecurityRiskyContracts {
  events(filter: { topic: "swap" }, limit: 100) {
    contract
    value
  }
}
# Then POST /scan on each unique contract address in sentinel-onchain-engine
```

## 9. Events in a ledger range

```graphql
query LedgerRange($from: Int!, $to: Int!) {
  events(filter: { ledgerGte: $from, ledgerLte: $to }, limit: 200) {
    id ledger contract topics value
  }
}
```
Variables: `{ "from": 51900000, "to": 51982441 }`

## 10. Pagination with cursor

```graphql
query PaginatedEvents($after: String) {
  events(limit: 50, after: $after) {
    edges {
      cursor
      node { id ledger contract topics value }
    }
    pageInfo { hasNextPage endCursor }
  }
}
```

## Using the REST API instead

All queries above have REST equivalents:

```bash
GET /events?contract=CAQK...&topic=transfer&limit=50&order=desc
GET /accounts/GPHANTOM.../events
GET /stats/top-contracts?metric=event_count&limit=10
```
