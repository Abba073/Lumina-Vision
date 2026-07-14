---
id: graphql-cookbook
title: GraphQL Query Cookbook
sidebar_label: GraphQL Cookbook
---

# GraphQL Query Cookbook

Ten common queries for exploring Stellar on-chain data via the Lumina Vision GraphQL API.

## Endpoint

```
POST https://api.lumina-vision.app/graphql
```

## 1. Latest events for a contract

```graphql
query LatestContractEvents($contractId: String!) {
  events(
    filter: { contractId: $contractId }
    pagination: { limit: 20 }
    orderBy: LEDGER_DESC
  ) {
    id
    ledger
    ledgerClosedAt
    topics
    value
    eventType
  }
}
```

## 2. Transfer events for an account

```graphql
query AccountTransfers($account: String!) {
  events(
    filter: {
      topics: [["transfer", $account]]
    }
    pagination: { limit: 50 }
  ) {
    id
    ledger
    contractId
    topics
    value
    ledgerClosedAt
  }
}
```

## 3. RWA token holder count (mint - burn)

```graphql
query RWATokenStats($contractId: String!) {
  eventStats(contractId: $contractId) {
    totalEvents
    byType {
      eventType
      count
      totalValue
    }
  }
}
```

## 4. Top 10 contracts by event volume (24h)

```graphql
query TopContractsByVolume {
  contractRankings(
    window: LAST_24H
    orderBy: EVENT_COUNT_DESC
    limit: 10
  ) {
    contractId
    eventCount
    totalValueStroops
    dominantEventType
  }
}
```

## 5. Events between two ledgers

```graphql
query EventsInRange($from: Int!, $to: Int!) {
  events(
    filter: { ledger: { gte: $from, lte: $to } }
    pagination: { limit: 200 }
  ) {
    id
    ledger
    contractId
    topics
    value
  }
}
```

## 6. Assembly DAO governance events

```graphql
query GovernanceEvents($governorContract: String!) {
  events(
    filter: {
      contractId: $governorContract
      topics: [["proposed"]]
    }
    orderBy: LEDGER_DESC
  ) {
    id
    ledger
    topics
    value
  }
}
```

## 7. Cascade Network disbursement feed

```graphql
query DisbursementFeed($treasuryContract: String!) {
  events(
    filter: {
      contractId: $treasuryContract
      topics: [["alloc"]]
    }
    orderBy: LEDGER_DESC
    pagination: { limit: 25 }
  ) {
    id
    ledger
    topics
    value
    ledgerClosedAt
  }
}
```

## 8. Cursor-based pagination

```graphql
query PaginatedEvents($cursor: String) {
  events(
    pagination: { limit: 100, after: $cursor }
    orderBy: LEDGER_ASC
  ) {
    edges {
      cursor
      node {
        id
        ledger
        contractId
        topics
        value
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
  }
}
```

## 9. Search by event value (amount filter)

```graphql
query LargeTransfers($minValueStroops: String!) {
  events(
    filter: {
      eventType: "transfer"
      value: { gte: $minValueStroops }
    }
    orderBy: VALUE_DESC
    pagination: { limit: 10 }
  ) {
    id
    contractId
    topics
    value
    ledger
  }
}
```

## 10. Real-time subscription (SSE endpoint)

For real-time events, use the SSE endpoint instead of polling GraphQL:

```typescript
const es = new EventSource(
  `https://api.lumina-vision.app/events/stream?contractId=${contractId}`
)
es.onmessage = (event) => {
  const ev = JSON.parse(event.data)
  console.log(`New event: ${ev.topics.join(', ')} → ${ev.value}`)
}
```

**WAVE CONTRIBUTION GAP**: The GraphQL schema and SSE endpoint are not yet fully implemented — see open Wave issues for the engine repo.
