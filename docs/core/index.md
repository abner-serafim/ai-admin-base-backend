# Módulos Core (`apps/api/src/core/`)

O diretório `apps/api/src/core/` contém a infraestrutura transversal inalterável da aplicação.

## Módulos Disponíveis
- [database](file:///home/links/dev/admin/base/apps/api/src/core/database): Prisma Service com suporte a Connection Pooling e divisão Read/Write.
- [redis](file:///home/links/dev/admin/base/apps/api/src/core/redis): Cliente Redis para armazenamento em memória e autorização RBAC.
- [logger](file:///home/links/dev/admin/base/apps/api/src/core/logger): Pino Logger estruturado em JSON com sanitização de campos sensíveis e propagação do `X-Request-ID`.
- [interceptors](file:///home/links/dev/admin/base/apps/api/src/core/interceptors): Interceptor de Envelope JSON para respostas de sucesso (`ApiSuccessResponse`) e Filtro de Exceção RFC 7807 para erros (`ApiErrorResponse`), consumindo `@shared/contracts`.
- [security](file:///home/links/dev/admin/base/apps/api/src/core/security): Service de Hashing Argon2id e RbacGuard para autorização via Redis.
- [admin-engine](file:///home/links/dev/admin/base/docs/core/admin-engine.md): Engine Genérico Metadata-Driven para CRUDs dinâmicos integrado com Zod e Prisma.

## Infraestrutura Containerizada
- **Node.js 24/26 (Alpine)**
- **MySQL 8.0/9.x**
- **Redis 7/8**
- **Orquestração Dev**: `docker compose up -d`
- **Orquestração Prod**: `docker compose -f docker-compose.prod.yml up -d --build`
