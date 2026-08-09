# AI Admin Base Backend

Backend Starter Kit com NestJS, Fastify, Prisma ORM, Redis, Pino Logger, Vitest e Docker.

## Stack Tecnológica
- **Runtime**: Node.js 26 (Alpine 3.23)
- **Framework Web**: NestJS + FastifyAdapter
- **ORM**: Prisma ORM (`prismaSchemaFolder`)
- **Banco Relacional**: MySQL 9.7
- **Cache & RBAC**: Redis 8.10
- **Runner de Testes**: Vitest

## Execução via Docker Compose

### Ambiente de Desenvolvimento (padrão)
```bash
# Subir serviços em modo desenvolvimento (watch mode)
docker compose up -d

# Visualizar logs da API
docker compose logs -f api

# Parar ambiente dev
docker compose down
```

### Ambiente de Produção
```bash
# Subir serviços em modo produção (imagem multi-stage compilada sem bind-mounts)
docker compose -f docker-compose.prod.yml up -d --build

# Visualizar logs da API em produção
docker compose -f docker-compose.prod.yml logs -f api

# Parar ambiente de produção
docker compose -f docker-compose.prod.yml down
```

## Endpoints de Monitoramento
- **Health Check**: `GET /health`
