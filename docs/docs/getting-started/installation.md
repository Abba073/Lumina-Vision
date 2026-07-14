# Installation

Get Lumina running locally or in production.

## Prerequisites

- **Docker & Docker Compose** - [Install Docker](https://docs.docker.com/get-docker/)
- **PostgreSQL 14+** - Or use Docker
- **Rust 1.70+** - For building from source
- **4GB RAM minimum** - 8GB recommended

## Quick Start with Docker

The fastest way to get started:

```bash
# Clone the repository
git clone https://github.com/lumina-vision/lumina-vision-engine.git
cd lumina-vision-engine

# Start all services
docker-compose up -d

# Wait for indexing to begin (~2 minutes)
docker-compose logs -f indexer
```

Services will be available at:
- **GraphQL API**: http://localhost:4000/graphql
- **GraphQL Playground**: http://localhost:4000/playground
- **PostgreSQL**: localhost:5432

## Manual Installation

### Step 1: Install Dependencies

```bash
# PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Step 2: Setup Database

```bash
# Create database
createdb lumina-vision

# Run migrations
psql lumina-vision < migrations/schema.sql
```

### Step 3: Build Lumina

```bash
# Clone and build
git clone https://github.com/lumina-vision/lumina-vision-engine.git
cd lumina-vision-engine
cargo build --release
```

### Step 4: Configure

Create `config.toml`:

```toml
[network]
horizon_url = "https://horizon.stellar.org"
network_passphrase = "Public Global Stellar Network ; September 2015"

[database]
url = "postgresql://localhost/lumina-vision"
pool_size = 20

[api]
host = "0.0.0.0"
port = 4000
enable_playground = true

[indexer]
start_ledger = "latest"  # or specific ledger number
batch_size = 100
workers = 4
```

### Step 5: Start Services

```bash
# Start indexer
./target/release/lumina-vision-indexer --config config.toml

# In another terminal, start API server
./target/release/lumina-vision-api --config config.toml
```

## Configuration Options

### Network Selection

```toml
# Mainnet (default)
horizon_url = "https://horizon.stellar.org"
network_passphrase = "Public Global Stellar Network ; September 2015"

# Testnet
horizon_url = "https://horizon-testnet.stellar.org"
network_passphrase = "Test SDF Network ; September 2015"

# Futurenet
horizon_url = "https://horizon-futurenet.stellar.org"
network_passphrase = "Test SDF Future Network ; October 2022"
```

### Performance Tuning

```toml
[indexer]
batch_size = 200        # Larger batches = faster indexing
workers = 8             # More workers = higher throughput
checkpoint_interval = 1000  # Commit progress every N ledgers

[database]
pool_size = 50          # Connection pool size
max_connections = 100   # Max concurrent connections

[cache]
enabled = true
ttl_seconds = 300
max_size_mb = 1024
```

## Verification

Test your installation:

```bash
# Check API health
curl http://localhost:4000/health

# Run test query
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ ledgers(limit: 1) { sequence timestamp } }"}'
```

## Monitoring

Access metrics at:

```bash
# Prometheus metrics
curl http://localhost:4000/metrics

# Indexing status
curl http://localhost:4000/status
```

Expected output:

```json
{
  "status": "syncing",
  "current_ledger": 45678900,
  "latest_ledger": 45678950,
  "lag_seconds": 5,
  "indexed_transactions": 1234567890
}
```

## Troubleshooting

### Indexer not progressing

Check Horizon connectivity:

```bash
curl https://horizon.stellar.org/
```

### Database connection errors

Verify PostgreSQL is running and credentials are correct:

```bash
psql lumina-vision -c "SELECT version();"
```

### High memory usage

Reduce batch size and worker count in config.

### Slow queries

Add database indexes:

```sql
CREATE INDEX idx_transactions_account ON transactions(source_account);
CREATE INDEX idx_operations_type ON operations(type);
```

## Next Steps

- [First Query Tutorial](../tutorials/first-query) - Learn GraphQL basics
- [Schema Reference](../reference/schema) - Explore available data
- [Production Deployment](../guides/deployment) - Deploy to production

Ready to query the Stellar blockchain? Let's write your first query!
