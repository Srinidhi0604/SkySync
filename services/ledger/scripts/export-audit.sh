#!/usr/bin/env bash
set -euo pipefail
FILE=${1:-/data/audit.log}
OUT_DIR=/data/exports
mkdir -p "$OUT_DIR"
STAMP=$(date +%s)
ZIP="$OUT_DIR/audit-$STAMP.zip"
SIG="$OUT_DIR/audit-$STAMP.sig"
node -e "const fs=require('fs');const crypto=require('crypto');const key=fs.readFileSync(process.env.AUDIT_HMAC_KEY_PATH||'./secrets/audit_hmac.key');const data=fs.readFileSync('$FILE');const h=crypto.createHmac('sha256',key);h.update(data);fs.writeFileSync('$SIG',h.digest('hex'));" 
zip -j "$ZIP" "$FILE" >/dev/null
echo "zip=$ZIP"
echo "sig=$SIG"

