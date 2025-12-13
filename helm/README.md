# Deploying SkySync with Helm

This directory contains Helm charts for deploying SkySync to Kubernetes clusters.

## Prerequisites

You'll need:
- Helm 3.x installed
- kubectl configured with access to your cluster
- A container registry (we use GitHub Container Registry in examples)
- External secret management (Vault, AWS Secrets Manager, etc.)

## Quick Deployment

First, do a dry run to see what will be created:

```bash
helm template sky-sync charts/api-gateway --values charts/values-staging.yaml
```

Deploy to staging:

```bash
helm upgrade --install api-gateway charts/api-gateway \
  --set image.tag=$IMAGE_TAG \
  --values charts/values-staging.yaml
```

Repeat this for each service: `auth`, `aggregator`, `booking`, `ledger`, `connector-stub`, `search`, and `frontend`.

## Security & Secrets

We don't commit secrets to the repo. Instead:

- Use external secret management systems like Vault or cloud providers' secret managers
- The in-cluster secret manifests are just templates
- Wire them up using tools like ExternalSecrets or sealed-secrets

You'll need to provide:
- Database connection strings
- JWT signing keys
- API keys for external services

## Networking

The charts include ingress configuration with TLS termination. We use cert-manager for automatic certificate management. The values files have examples for both staging and production environments.

## Scaling

Horizontal Pod Autoscalers are included but disabled by default. Enable them by setting `hpa.enabled=true` in your values file, and adjust the CPU/memory thresholds as needed.

For high-traffic scenarios, you might want to use custom metrics based on queue length (RabbitMQ) or request rate.



