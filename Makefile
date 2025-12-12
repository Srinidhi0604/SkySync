PROJECT_NAME=cargos

up:
\tdocker-compose up -d --build

seed:
\tnpm install
\tnpx ts-node scripts/seed-data.ts

smoke-test:
\tbash ./scripts/smoke-test.sh

down:
\tdocker-compose down -v

.PHONY: up seed smoke-test down



