# Penetration test checklist (abridged)

- Auth: test JWT signature bypass, algorithm confusion, weak KID lookups, replay of Idempotency-Key.
- API: fuzz booking/search inputs, SSRF attempts via connector URLs, rate-limit brute force.
- Storage: verify Postgres roles least-privilege, audit logging immutability, Redis auth on.
- Transport: ensure TLS enforced on ingress; HSTS, secure cookies on frontend.
- Secrets: scan images for embedded secrets; verify Vault/KMS integration; rotate keys.
- Supply chain: pin base images, sign images (cosign), verify SBOMs, run dependency scanning.
- DoS: simulate queue backlog, connector timeouts, Redis eviction; ensure HPA triggers.



