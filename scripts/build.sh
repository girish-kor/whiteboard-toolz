#!/usr/bin/env bash
set -euo pipefail
REGISTRY=${REGISTRY:-your-registry}
TAG=${TAG:-latest}
docker build -t "$REGISTRY/whiteboard-backend:$TAG"  ./backend
docker build -t "$REGISTRY/whiteboard-frontend:$TAG" ./frontend
docker push "$REGISTRY/whiteboard-backend:$TAG"
docker push "$REGISTRY/whiteboard-frontend:$TAG"
