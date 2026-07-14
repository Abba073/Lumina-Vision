---
id: overview
title: API Overview
sidebar_position: 1
---

# Lumina API

Lumina exposes a **REST API** and a **GraphQL API** for querying indexed Stellar events.

## Base URL

```
https://api.lumina-vision.dev
```

For local dev: `http://localhost:4000`

## Authentication

Currently open — no API key required. Rate limiting applies: 100 req/min per IP.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness check |
| GET | `/stats` | Network-wide statistics |
| GET | `/events` | Query events with filters |
| GET | `/contracts/:address/events` | Events for a contract |
| GET | `/accounts/:id/events` | Events involving an account |
