#!/usr/bin/env bash
set -euo pipefail
TAG=${1:-$(git rev-parse --short HEAD)}
OUT=release-artifacts
mkdir -p $OUT

echo "Building images..."
docker build -t cargoshare/api-gateway:$TAG -f services/api-gateway/Dockerfile .
docker build -t cargoshare/aggregator:$TAG -f services/aggregator/Dockerfile .

echo "Packaging Helm charts..."
helm package charts/api-gateway -d $OUT
helm package charts/auth -d $OUT
helm package charts/aggregator -d $OUT
helm package charts/booking -d $OUT
helm package charts/ledger -d $OUT
helm package charts/connector-stub -d $OUT
helm package charts/search -d $OUT
helm package charts/frontend -d $OUT

echo "Assembling tarball..."
tar -czf cargoshare-$TAG.tar.gz UNISYS_IP_ASSIGNMENT.md $OUT
sha256sum cargoshare-$TAG.tar.gz > cargoshare-$TAG.sha256
echo "done: cargoshare-$TAG.tar.gz"



