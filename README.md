# Whiteboard Toolz

Production-ready real-time collaborative whiteboard.

## Stack

- **Frontend**: Preact + Tailwind + Zustand + Socket.IO client
- **Backend**: Node.js + Express + Socket.IO + Redis adapter
- **Database**: MongoDB (operation log model)
- **Auth**: JWT (short-lived) + httpOnly refresh cookie + bcrypt
- **Infra**: Docker multi-stage builds + Kubernetes + nginx

## Local Development

```bash
cp .env.example .env
# Fill in .env values
bash scripts/dev.sh
# → Frontend: http://localhost:3000
# → Backend:  http://localhost:5000
```

## Production Deploy

```bash
export REGISTRY=your-registry TAG=v1.0.0
bash scripts/deploy.sh
```

## Security Notes

- Never commit `.env` — it is in `.gitignore`
- Replace `CHANGE_ME` secrets before any deployment
- Use SendGrid/Postmark/SES — not raw Gmail SMTP
- Replace `yourdomain.com` in `k8s/ingress.yaml`
- Replace `your-registry` in `k8s/backend.yaml`, `k8s/frontend.yaml`, `scripts/build.sh`

## Architecture

See `docs/architecture.md`.
