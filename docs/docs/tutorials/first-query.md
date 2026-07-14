# Your First GraphQL Query

**Estimated time: 10 minutes**

Learn how to query Stellar blockchain data using Lumina's GraphQL API.

## Prerequisites

- Lumina running locally or access to hosted instance
- Basic GraphQL knowledge (optional but helpful)

## Step 1: Access GraphQL Playground

Open your browser to:

```
http://localhost:4000/playground
```

You'll see an interactive GraphQL interface where you can write and test queries.

## Step 2: Your First Query

Let's fetch the latest 5 ledgers:

```graphql
query LatestLedgers {
  ledgers(limit: 5, orderBy: sequence_DESC) {
    sequence
    timestamp
    transactionCount
    operationCount
  }
}
```

Click **Play** ▶️

Response:

```json
{
  "data": {
    "ledgers": [
      {
        "sequence": 45678950,
        "timestamp": "2024-06-03T12:34:56Z",
        "transactionCount": 123,
        "operationCount": 456
      },
      // ... 4 more
    ]
  }
}
```

## Step 3: Query Transactions

Find transactions for a specific account:

```graphql
query AccountTransactions {
  transactions(
    where: { sourceAccount: "GABC...XYZ" }
    limit: 10
  ) {
    id
    timestamp
    successful
    fee
    operations {
      type
      sourceAccount
    }
  }
}
```

## Step 4: Filter with Conditions

Complex filtering:

```graphql
query HighValuePayments {
  operations(
    where: {
      type: PAYMENT
      amount_gte: "1000"
      asset: { code: "USDC" }
    }
    orderBy: timestamp_DESC
    limit: 20
  ) {
    id
    timestamp
    from
    to
    amount
    asset {
      code
      issuer
    }
  }
}
```

## Step 5: Aggregations

Get statistics:

```graphql
query NetworkStats {
  transactionsAggregate {
    count
    sum {
      fee
    }
    avg {
      fee
    }
  }
  
  operationsAggregate(where: { type: PAYMENT }) {
    count
  }
}
```

## Step 6: Real-time Subscriptions

Subscribe to new transactions:

```graphql
subscription NewTransactions {
  transactionCreated {
    id
    timestamp
    sourceAccount
    operations {
      type
    }
  }
}
```

## Common Query Patterns

### Get account balance history

```graphql
query BalanceHistory {
  accountBalances(
    where: { account: "GABC...XYZ" }
    orderBy: timestamp_DESC
  ) {
    timestamp
    balance
    asset {
      code
    }
  }
}
```

### Find DEX trades

```graphql
query RecentTrades {
  operations(
    where: { 
      type: MANAGE_BUY_OFFER
      OR: { type: MANAGE_SELL_OFFER }
    }
    limit: 50
  ) {
    timestamp
    ... on ManageBuyOffer {
      buyingAsset { code }
      sellingAsset { code }
      price
      amount
    }
  }
}
```

### Contract invocations

```graphql
query ContractCalls {
  operations(
    where: { 
      type: INVOKE_HOST_FUNCTION
      contractId: "CBCD...WXYZ"
    }
  ) {
    id
    timestamp
    ... on InvokeHostFunction {
      function
      parameters
      result
    }
  }
}
```

## Query Variables

Make queries reusable with variables:

```graphql
query TransactionsByAccount($account: String!, $limit: Int = 10) {
  transactions(
    where: { sourceAccount: $account }
    limit: $limit
  ) {
    id
    timestamp
  }
}
```

Variables:

```json
{
  "account": "GABC...XYZ",
  "limit": 20
}
```

## Error Handling

Queries can return errors:

```json
{
  "errors": [
    {
      "message": "Invalid account format",
      "path": ["transactions"],
      "extensions": {
        "code": "BAD_USER_INPUT"
      }
    }
  ]
}
```

## Performance Tips

1. **Use pagination** - Don't fetch thousands of records at once
2. **Limit fields** - Only request fields you need
3. **Use indexes** - Filter on indexed fields (account, timestamp)
4. **Cache results** - Use HTTP caching headers

## Next Steps

- [Advanced Queries](./advanced-queries) - Complex filtering and joins
- [Subscriptions Guide](./subscriptions) - Real-time data streaming
- [Schema Reference](../reference/schema) - Complete API documentation

## Troubleshooting

### Connection refused
Ensure Lumina is running: `docker-compose ps`

### Empty results
Check if indexer has synced: `curl http://localhost:4000/status`

### Slow queries
Add `.explain` to see query plan and optimize filters

You're now ready to build powerful Stellar applications with Lumina!
