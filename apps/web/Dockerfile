# apps/web/Dockerfile
FROM node:24-alpine AS base
RUN corepack enable pnpm

# Development stage (used for hot-reloading in docker-compose.yml)
FROM base AS development
WORKDIR /app
COPY pnpm-workspace.yaml package.json turbo.json pnpm-lock.yaml* ./
COPY packages/contracts ./packages/contracts
COPY apps/web ./apps/web
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shared/contracts build
WORKDIR /app/apps/web
EXPOSE 3000
CMD ["pnpm", "dev"]

# Builder stage
FROM base AS builder
WORKDIR /app
COPY pnpm-workspace.yaml package.json turbo.json pnpm-lock.yaml* ./
COPY packages/contracts ./packages/contracts
COPY apps/web ./apps/web
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shared/contracts build
RUN mkdir -p apps/web/public
RUN pnpm --filter @apps/web build

# Production runner stage
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static

EXPOSE 3000
CMD ["node", "apps/web/server.js"]
