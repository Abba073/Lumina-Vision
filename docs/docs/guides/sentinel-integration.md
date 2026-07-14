---
id: sentinel-onchain-integration
title: Sentinel Integration
sidebar_position: 3
---

# Sentinel Integration

Lumina and Sentinel are designed to work together. Use Lumina to
discover active contract addresses on-chain, then feed them into Sentinel for
security scanning.

## Workflow

```bash
# 1. Get top active contracts from Lumina
curl "https://api.lumina-vision.dev/events?limit=200" | \
  jq '[.[].contract] | unique | .[:10][]' > contracts.txt

# 2. Scan each with Sentinel CLI
while read addr; do
  sentinel-onchain scan --contract "$addr" --output sarif
done < contracts.txt
```

## Why this matters

Contract addresses discovered through Lumina are guaranteed to be
**actively deployed** on the network. Scanning them with Sentinel proactively
protects the ecosystem from known vulnerability patterns.
