# Load testing

Run locally:
```bash
GATEWAY_URL=http://localhost:8080 TEST_FLIGHT_ID=<id> k6 run load/booking_stress_test.js
```

Suggested staging threshold: p95 < 800ms, error rate <1%.

Report template:
- Date, build/tag
- RPS achieved, VUs
- Error rate, p95/p99 latency
- CPU/mem per service (from Prometheus)
- Notes on saturation (Redis, Postgres, RabbitMQ)



