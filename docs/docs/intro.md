# Introduction

Welcome to Lumina - the decentralized data indexing and querying platform for the Stellar blockchain.

## What is Lumina?

Lumina provides fast, reliable, and decentralized access to Stellar blockchain data. Think of it as a GraphQL-powered index that makes querying transactions, contracts, and ledger data as easy as querying a traditional database.

## Key Features

- **GraphQL API** - Intuitive querying with GraphQL
- **Real-time Subscriptions** - WebSocket support for live data
- **Historical Data** - Complete blockchain history indexing
- **Custom Filters** - Powerful filtering and aggregation
- **High Performance** - Sub-100ms query response times
- **Decentralized** - No single point of failure

## Why Lumina?

Building dApps requires fast access to blockchain data. Direct RPC calls are slow and limited. Lumina solves this by:

- **Instant Queries** - Pre-indexed data for fast retrieval
- **Complex Filters** - Search by any field combination
- **Aggregations** - Analytics and statistics built-in
- **Developer Friendly** - GraphQL playground and docs
- **Cost Effective** - Lower infrastructure costs

## Quick Example

```graphql
query {
  transactions(
    where: { account: "GABC..." }
    orderBy: timestamp_DESC
    limit: 10
  ) {
    id
    timestamp
    operations {
      type
      amount
    }
  }
}
```

## Use Cases

- **Wallet Applications** - Transaction history and balance tracking
- **DEX Interfaces** - Trade history and liquidity analytics
- **Analytics Dashboards** - Network statistics and trends
- **DeFi Protocols** - Price feeds and market data
- **Block Explorers** - Comprehensive blockchain browsing

## Architecture

```mermaid
graph LR
    Stellar[Stellar Network] --> Indexer[Lumina Engine]
    Indexer --> Database[(PostgreSQL)]
    Database --> GraphQL[GraphQL API]
    GraphQL --> Client[Your dApp]
```

## Next Steps

- [Installation](./getting-started/installation) - Set up your own node
- [Quick Start](./tutorials/first-query) - Run your first query
- [GraphQL Schema](./reference/schema) - Explore the API
- [Deployment](./guides/deployment) - Production deployment guide

## Community

- [GitHub](https://github.com/lumina-vision/lumina-vision)
- [Discord](https://discord.gg/lumina-vision)
- [Drips Wave](https://www.drips.network/wave) - Contribute and earn

Ready to supercharge your Stellar dApp? Let's get started!
