# apps/api/Dockerfile
FROM node:24-alpine AS base
RUN apk add --no-cache openssl libc6-compat
RUN corepack enable pnpm

# Development stage (used for hot-reloading in docker-compose.yml)
FROM base AS development
WORKDIR /app
COPY pnpm-workspace.yaml package.json turbo.json pnpm-lock.yaml* ./
COPY packages/contracts ./packages/contracts
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shared/contracts build
RUN pnpm --filter @apps/api exec prisma generate
WORKDIR /app/apps/api
EXPOSE 3000
CMD ["pnpm", "start:dev"]

# Builder stage
FROM base AS builder
WORKDIR /app
COPY pnpm-workspace.yaml package.json turbo.json pnpm-lock.yaml* ./
COPY packages/contracts ./packages/contracts
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @shared/contracts build
RUN pnpm --filter @apps/api exec prisma generate
RUN pnpm --filter @apps/api build

# Production runner stage
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/contracts ./packages/contracts
COPY --from=builder /app/apps/api ./apps/api

WORKDIR /app/apps/api
EXPOSE 3000
CMD ["node", "dist/src/main.js"]
