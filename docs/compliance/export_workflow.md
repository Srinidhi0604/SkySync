# Audit export workflow

1) Generate export:
   ```bash
   services/ledger/scripts/export-audit.sh /data/audit.log
   ```
   Produces `/data/exports/audit-<ts>.zip` and `/data/exports/audit-<ts>.sig`.
2) Validation:
   ```bash
   node -e "const fs=require('fs');const crypto=require('crypto');const key=fs.readFileSync('./secrets/audit_hmac.key');const data=fs.readFileSync('/data/exports/audit-<ts>.zip');const sig=fs.readFileSync('/data/exports/audit-<ts>.sig','utf8');const h=crypto.createHmac('sha256',key);h.update(data);console.log(h.digest('hex')===sig);"
   ```
3) Storage: upload both ZIP and signature to object storage bucket with immutable retention (e.g., S3 Object Lock or GCS retention policy).
4) Key rotation: rotate HMAC key quarterly via KMS/Vault; keep previous key for verification during retention window.
5) Access control: limit read to audit/compliance role; log access; require MFA for key retrieval.



