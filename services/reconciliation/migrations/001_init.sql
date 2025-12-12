CREATE TABLE IF NOT EXISTS reconciliation_reports (
  id UUID PRIMARY KEY,
  run_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  from_ts TIMESTAMPTZ,
  to_ts TIMESTAMPTZ,
  csv_path TEXT NOT NULL,
  summary JSONB NOT NULL
);



