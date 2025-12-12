CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY,
  flight_id UUID REFERENCES flights(id),
  airline_id TEXT NOT NULL,
  amount_kg INTEGER NOT NULL,
  status TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);



