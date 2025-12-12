# TLS / ingress guidance

- Terminate TLS at ingress controller (nginx/contour). Use cert-manager for ACME issuance.
- Example annotations: `cert-manager.io/cluster-issuer: letsencrypt-prod`.
- Enforce HTTPS redirect, HSTS (at least 6 months), and disable weak ciphers.
- For internal service-to-service, prefer mTLS via service mesh (Linkerd/Istio) where available.
- Rotate certificates at 60–90 day cadence; alert on expiry <15 days.



