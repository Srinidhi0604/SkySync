DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'capacity_slots_flight_unique'
  ) THEN
    ALTER TABLE capacity_slots
      ADD CONSTRAINT capacity_slots_flight_unique UNIQUE (flight_id);
  END IF;
END $$;

