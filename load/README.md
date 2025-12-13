# Load Testing

We use k6 for load testing the booking flow to make sure it can handle real-world traffic.

## Running Tests Locally

Set up your environment variables and run the booking stress test:

```bash
export GATEWAY_URL=http://localhost:8080
export TEST_FLIGHT_ID=your-flight-id-here
k6 run load/booking_stress_test.js
```

You'll need to get a valid flight ID from your running system first.

## Performance Targets

For staging environments, we aim for:
- 95th percentile latency under 800ms
- Error rate below 1%

## Test Reporting

When running performance tests, please include:

- Date and build/commit hash
- Requests per second achieved and virtual users used
- Error rates and latency percentiles (p50, p95, p99)
- CPU and memory usage per service (from Prometheus metrics)
- Any observations about system bottlenecks (database, Redis, message queues)

This helps us understand how the system behaves under load and identify performance bottlenecks before they affect production.



