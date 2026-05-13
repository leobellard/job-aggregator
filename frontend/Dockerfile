FROM node:20-alpine AS builder
WORKDIR /app

COPY src/package.json src/package-lock.json ./
RUN npm ci

COPY src/ .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=development

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s \
    CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "server.js"]
