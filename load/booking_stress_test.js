import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '1m',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800']
  }
};

const BASE = __ENV.GATEWAY_URL || 'http://localhost:8080';
const FLIGHT_ID = __ENV.TEST_FLIGHT_ID;
const AIRLINE_ID = __ENV.TEST_AIRLINE_ID || 'ALPHA';

export default function () {
  if (!FLIGHT_ID) {
    return;
  }
  const payload = JSON.stringify({ flight_id: FLIGHT_ID, airline_id: AIRLINE_ID, amount_kg: 200 });
  const headers = { 'Content-Type': 'application/json', 'Idempotency-Key': `k6-${__ITER}-${__VU}` };
  const res = http.post(`${BASE}/bookings`, payload, { headers });
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}



