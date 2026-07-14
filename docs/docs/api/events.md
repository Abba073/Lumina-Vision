---
id: events
title: Events
sidebar_position: 2
---

# GET /events

Returns a paginated list of indexed Soroban events.

## Query Parameters

| Param | Type | Description |
|-------|------|-------------|
| `contract` | string | Filter by contract address |
| `topic` | string | Filter by topic value |
| `limit` | number | Max results (default 50, max 200) |

## Example

```bash
curl "https://api.lumina-vision.dev/events?contract=CXXX&limit=10"
```

## Response

```json
[
  {
    "id": "0000001234-0000000001",
    "ledger": 1234567,
    "contract": "CXXX...",
    "topics": ["transfer", "GABC...", "GDEF..."],
    "value": "1000000000",
    "timestamp": "2026-05-10T12:00:00Z"
  }
]
```
