---
id: quickstart
title: Quickstart
sidebar_position: 1
---

# Quickstart

Get indexed Stellar events in your app in under 5 minutes.

## 1. Fetch recent events

```typescript
const res = await fetch('https://api.lumina-vision.dev/events?limit=10')
const events = await res.json()
console.log(events)
```

## 2. Filter by contract

```typescript
const CONTRACT = 'CXXX...'
const res = await fetch(`https://api.lumina-vision.dev/events?contract=${CONTRACT}`)
const events = await res.json()
```

## 3. Watch an account

```typescript
const ACCOUNT = 'GABC...'
const res = await fetch(`https://api.lumina-vision.dev/accounts/${ACCOUNT}/events`)
const events = await res.json()
```

## Next steps

- [dApp integration guide](./dapp-integration)
- [Sentinel integration](./sentinel-onchain-integration)
