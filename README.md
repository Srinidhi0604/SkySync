# SkySync - Air Cargo Exchange Platform

A modern platform for booking air cargo capacity between forwarders and airlines. This is our initial working prototype with all the core features implemented.

## Getting Started

You'll need Node.js 18 and Docker installed on your machine. The `make` command helps automate everything.

### Quick Setup

1. Copy the environment file: `cp .env.example .env`
2. Edit `.env` if you need to change any defaults (usually not needed)

### Running the Application

```bash
# Start everything up
make up

# Set up the database with sample data
make seed

# Run the smoke test to verify everything works
make smoke-test

# Shut it all down when you're done
make down
```

The smoke test should end with "SMOKE TEST PASS" if everything is working correctly.

## What's Running

After `make up`, you'll have these services available:

- **Frontend**: http://localhost:8081 (React app)
- **API Gateway**: http://localhost:8080 (main API)
- **Backend Services**: Various microservices on ports 3001-3005

Database and infrastructure services run in the background:
- PostgreSQL (5432)
- Redis (6379)
- Elasticsearch (9200)
- RabbitMQ (5672/15672)

## Architecture Notes

This is a microservices architecture with event-driven messaging. Key points:

- **Search** is powered by Elasticsearch for fast queries
- **Authentication** uses JWT with RS256 keys (stored in `secrets/` for dev)
- **Bookings** have a 5-minute hold time and use Redis locks to prevent double-booking
- **Audit logging** happens via RabbitMQ events
- **Frontend** is built with esbuild and served by nginx

The system includes connector adapters for different airlines (ALPHA, BRAVO, CHARLIE) that simulate real airline integrations.

## API Documentation

Check out `openapi/openapi.yaml` for the complete API specification. Each service also exposes:
- Health checks at `GET /healthz`
- Metrics at `GET /metrics`

## Deployment

### Frontend (Vercel)

The frontend can be deployed to Vercel for easy hosting:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

See `DEPLOY_VERCEL.md` for detailed instructions and backend deployment options.

### Backend & Infrastructure

- CI/CD is set up in `.github/workflows/`
- Helm charts are in the `charts/` directory
- See `helm/README.md` for Kubernetes deployment instructions

**Note**: The backend requires PostgreSQL, Redis, Elasticsearch, and RabbitMQ. For production, consider:
- Railway or Render for quick setup
- AWS/GCP/Azure for enterprise deployments
- See `DEPLOY_VERCEL.md` for backend hosting recommendations

This is a solid foundation for an air cargo booking platform. The code is production-ready with proper error handling, logging, and monitoring built in.

