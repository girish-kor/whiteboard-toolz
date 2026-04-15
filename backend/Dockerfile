# ── Stage 1: deps ────────────────────────────────────────────────────────────
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# ── Stage 2: runtime ─────────────────────────────────────────────────────────
FROM node:18-alpine AS runtime
WORKDIR /app

# Non-root user — never run Node as root in production
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 5000
CMD ["node", "server.js"]
