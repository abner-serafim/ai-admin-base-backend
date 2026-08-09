# Multi-stage Dockerfile for NestJS API (Node 26 + Alpine 3.23)

# --- STAGE 1: Development & Build ---
FROM node:26-alpine3.23 AS development

# Install OpenSSL for Prisma client compatibility in Alpine
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package management files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy entire source code (including prisma/ and prisma/schemas/)
COPY . .

# Environment dummy variables for Prisma Client generation during build
ENV DATABASE_URL_WRITE="mysql://root:root@localhost:3306/app_db"
ENV DATABASE_URL_READ="mysql://root:root@localhost:3306/app_db"

# Generate Prisma Client
RUN npx prisma generate

# Build application
RUN npm run build

# --- STAGE 2: Production ---
FROM node:26-alpine3.23 AS production

RUN apk add --no-cache openssl

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY package*.json ./

# Install production dependencies only
RUN npm install --only=production

# Copy source and build artifacts
COPY --from=development /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=development /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=development /app/prisma ./prisma
COPY --from=development /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]
