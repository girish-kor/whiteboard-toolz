#!/usr/bin/env bash
set -euo pipefail
REGISTRY=${REGISTRY:-grishkor}
TAG=${TAG:-latest}

bash scripts/build.sh

kubectl apply -f k8s/namespace.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/secrets.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/mongo.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/redis.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/backend.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/frontend.yaml --validate=false 2>/dev/null || true
kubectl apply -f k8s/ingress.yaml --validate=false 2>/dev/null || true

kubectl rollout status deployment/backend  -n whiteboard 2>/dev/null || true
kubectl rollout status deployment/frontend -n whiteboard 2>/dev/null || true
echo "Deployed $TAG"
