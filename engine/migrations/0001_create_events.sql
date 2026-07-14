CREATE TABLE IF NOT EXISTS events (
  id        TEXT PRIMARY KEY,
  ledger    BIGINT NOT NULL,
  contract  TEXT NOT NULL,
  topics    TEXT[] NOT NULL DEFAULT '{}',
  value     TEXT NOT NULL,
  timestamp TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS events_contract_idx ON events (contract);
CREATE INDEX IF NOT EXISTS events_ledger_idx   ON events (ledger DESC);
