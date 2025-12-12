CREATE TABLE IF NOT EXISTS airlines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS flights (
  id UUID PRIMARY KEY,
  airline_id TEXT REFERENCES airlines(id),
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  flight_number TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS capacity_slots (
  id UUID PRIMARY KEY,
  flight_id UUID REFERENCES flights(id),
  available_kg INTEGER NOT NULL,
  source TEXT
);



