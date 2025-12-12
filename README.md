# CargoShare — Phase 1 Vertical Slice

## Quickstart
- Prereqs: Node 18, Docker, Docker Compose, `make`.
- Copy `.env.example` to `.env` and adjust if needed.

### Commands
- `make up` – build and start all services.
- `make seed` – run DB migrations and seed users/airlines/flights/capacity into Postgres + Redis.
- `make smoke-test` – end-to-end check: inventory push → search → booking (idempotent, Redis lock) → concurrency guard. Prints `SMOKE TEST PASS` on success.
- `make down` – stop and remove containers/volumes.

Expected outputs:
- `make up`: services healthy on localhost ports (gateway :8080, frontend :8081).
- `make seed`: logs `seed complete`.
- `make smoke-test`: ends with `SMOKE TEST PASS`.

### Ports
- Postgres 5432, Redis 6379, Elasticsearch 9200, RabbitMQ 5672/15672
- Auth 3001, Aggregator 3002, Booking 3003, Ledger 3004, Connector Stub 3005
- API Gateway 8080, Frontend 8081

### Notes
- JWT RS256 keys live in `secrets/` (dev only).
- Reservation TTL: 300s. Connector retries: 3 with exponential backoff.
- Health: `GET /healthz`; Metrics: `GET /metrics` on each service.
- Search now backed by Elasticsearch via aggregator ingest.
- Events flow through RabbitMQ fanout for audit (ledger subscriber).
- React frontend is built with esbuild; served by nginx container.
- OpenAPI: `openapi/openapi.yaml`.
- Reconciliation service exports `/data/recon/*.csv`; settlement computes dues per airline.
- Connector adapters: ALPHA/BRAVO/CHARLIE stub services at :3006/:3007/:3008 with per-airline logic; booking routes by airline ID.
- CI: `.github/workflows/ci.yml`; staging deploy dry-run: `.github/workflows/deploy-staging.yml`.
- Helm charts under `charts/`; see `helm/README.md` for commands.

