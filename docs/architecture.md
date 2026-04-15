# Architecture

## Data Flow

```
Browser (Preact)
  │  REST (auth, board CRUD)
  │  WebSocket (ops, cursor)
  ▼
Nginx Ingress
  ├─ /api, /socket.io → Backend pods (Node.js + Socket.IO)
  └─ /               → Frontend pods (nginx static)

Backend pods (N replicas, stateless)
  ├─ Redis adapter  ← ensures cross-pod WebSocket event delivery
  ├─ MongoDB        ← operation log (append-only), users, refresh tokens
  └─ Redis          ← Socket.IO pub/sub

MongoDB (StatefulSet + PVC)
Redis   (Deployment)
```

## Key Design Decisions

| Decision | Rationale |
|---|---|
| Operation log (not element blob) | Enables undo, audit, incremental sync, conflict detection |
| Redis Socket.IO adapter | Allows horizontal backend scaling without sticky sessions |
| httpOnly refresh cookie | Refresh token invisible to JS — mitigates XSS theft |
| Server-assigned seq numbers | Prevents client-side sequence forgery; enforces ordering |
| bcrypt cost 12 | Minimum recommended; argon2id is preferable for new systems |
| Zod validation on WS payloads | Prevents malformed ops reaching DB |

## Known Limitations / Next Steps

- No full CRDT (Yjs/Automerge): concurrent edits to the same element can conflict.
  The operation log provides the foundation for adding OT or CRDT later.
- Canvas rendering is minimal — integrate Konva.js or Fabric.js for shapes, selection, transforms.
- No WebRTC for voice/video presence.
- No E2E tests — add Playwright.
