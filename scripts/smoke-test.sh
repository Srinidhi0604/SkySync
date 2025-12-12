#!/usr/bin/env bash
set -euo pipefail
BASE=${GATEWAY_URL:-http://localhost:8080}

sleep 5
npm run seed
sleep 3

curl -s -X POST "$BASE/connectors/ALPHA/inventory" -H 'Content-Type: application/json' -d '{"flight_number":"ALPHA200","origin":"DEL","destination":"LHR","departure_time":"'"$(date -u -d "+1 day" +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v+1d +%Y-%m-%dT%H:%M:%SZ)"'","capacity":{"amount":5,"unit":"ULD","uld_type":"LD3"}}' > /dev/null
sleep 2

search=$(curl -s "$BASE/search?origin=DEL&destination=LHR")
flight_id=$(echo "$search" | python - <<'PY'
import sys, json
try:
    data=json.load(sys.stdin)
    print(data[0]['flight_id'])
except Exception:
    print('')
PY
)
if [ -z "$flight_id" ]; then
  echo "no flight found"; exit 1;
fi

booking=$(curl -s -X POST "$BASE/bookings" -H 'Content-Type: application/json' -H 'Idempotency-Key: smoke-1' -d '{"flight_id":"'"$flight_id"'","airline_id":"ALPHA","amount_kg":500}')
echo "$booking" | grep -q CONFIRMED || { echo "booking not confirmed"; exit 1; }

export TEST_FLIGHT_ID=$flight_id
export TEST_AIRLINE_ID=ALPHA
node scripts/concurrency-test.js

echo "SMOKE TEST PASS"



