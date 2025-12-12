# JWT key rotation (dev/staging/prod)

1) Store signing keys in Vault/KMS (HSM-backed). Never commit plaintext keys.
2) Maintain two active key pairs: `kid=current`, `kid=next`. Publish public keys via JWKS endpoint or ConfigMap.
3) Update services to accept both `current` and `next` public keys. Set `JWT_KEY_IDS=current,next`.
4) Deploy new private key as `next` and rotate issuance to `next` (set `JWT_ACTIVE_KID=next`).
5) After token TTL expires (>= max session lifetime), retire `current` and promote `next` to `current`.
6) Audit logs for verification errors; alert on signature failures >0.1% of traffic.
7) For emergency rotation, revoke all tokens and force re-login; distribute updated JWKS immediately.



