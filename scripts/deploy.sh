#!/usr/bin/env bash
set -euo pipefail
REGISTRY=${REGISTRY:-your-registry}
TAG=${TAG:-latest}

bash scripts/build.sh

kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml

kubectl rollout status deployment/backend  -n whiteboard
kubectl rollout status deployment/frontend -n whiteboard
echo "Deployed $TAG"
