# Módulos Core (`src/core/`)

O diretório `src/core/` contém a infraestrutura transversal inalterável da aplicação.

## Módulos Disponíveis
- [database](file:///home/links/dev/admin/base/src/core/database): Prisma Service com suporte a Connection Pooling e divisão Read/Write (`DATABASE_URL_WRITE` e `DATABASE_URL_READ`).
- [redis](file:///home/links/dev/admin/base/src/core/redis): Cliente Redis para armazenamento em memória e autorização RBAC (`user:{userId}:permissions`).
- [logger](file:///home/links/dev/admin/base/src/core/logger): Pino Logger estruturado em JSON com sanitização de campos sensíveis e propagação do `X-Request-ID`.
- [interceptors](file:///home/links/dev/admin/base/src/core/interceptors): Interceptor de Envelope JSON para respostas de sucesso e Filtro de Exceção RFC 7807 para erros.
- [security](file:///home/links/dev/admin/base/src/core/security): Service de Hashing Argon2id e RbacGuard para autorização via Redis.
- [admin-engine](file:///home/links/dev/admin/base/docs/core/admin-engine.md): Engine Genérico Metadata-Driven para CRUDs dinâmicos com Zod e Prisma.

## Infraestrutura Containerizada
- **Node.js 26 (Alpine 3.23)**
- **MySQL 9.7** (`mysql:9.7`)
- **Redis 8.10** (`redis:8.10-alpine`)
- **Orquestração Dev**: `docker-compose up -d`
- **Orquestração Prod**: `docker-compose -f docker-compose.prod.yml up -d --build`
