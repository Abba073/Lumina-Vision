use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Event {
    pub id: String,
    pub ledger: i64,
    pub contract: String,
    pub topics: Vec<String>,
    pub value: String,
    pub timestamp: String,
}

#[derive(Debug, Serialize)]
pub struct Stats {
    pub total_events: i64,
    pub total_contracts: i64,
    pub latest_ledger: i64,
    pub events_last_24h: i64,
}
