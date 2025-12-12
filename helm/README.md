# Helm deployment notes

## Prereqs
- Helm 3.x, kubectl access to staging/production clusters.
- Secrets managed via Vault/KMS or Kubernetes secrets injected by CI (no plaintext committed).
- Images hosted in registry (examples use `ghcr.io/org`).

## Render / dry-run
```bash
helm template cargoshare charts/api-gateway --values charts/values-staging.yaml
```

## Deploy
```bash
helm upgrade --install api-gateway charts/api-gateway \
  --set image.tag=$IMAGE_TAG \
  --values charts/values-staging.yaml
```

Repeat for `auth`, `aggregator`, `booking`, `ledger`, `connector-stub`, `search`, `frontend`.

## Secrets
- Use external secret stores (Vault, AWS Secrets Manager, GCP Secret Manager) to supply DB URLs, JWT keys, and HMAC keys.
- In-cluster Secret manifests are placeholders only; wire them via ExternalSecrets or sealed-secrets.

## TLS / ingress
- Terminate TLS with ingress controller; example values include cert-manager annotations and secret names for staging/production.

## Autoscaling
- HPA manifests included; set `hpa.enabled=true` and adjust CPU/custom metrics in values.



