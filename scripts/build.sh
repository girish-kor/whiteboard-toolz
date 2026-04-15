#!/usr/bin/env bash
set -euo pipefail
REGISTRY=${REGISTRY:-grishkor}
TAG=${TAG:-latest}
docker build -t "$REGISTRY/whiteboard-backend:$TAG"  ./backend
docker build -t "$REGISTRY/whiteboard-frontend:$TAG" ./frontend
if [ "$REGISTRY" != "grishkor" ]; then
  docker push "$REGISTRY/whiteboard-backend:$TAG"
  docker push "$REGISTRY/whiteboard-frontend:$TAG"
fi
