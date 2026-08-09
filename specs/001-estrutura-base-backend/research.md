# Phase 0 Research: Estrutura Base Backend NestJS

**Feature**: Estrutura Base Backend NestJS com Fastify, Prisma e Redis
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/001-estrutura-base-backend/spec.md)

## Decisions and Technical Choices

### 1. Framework Web e Adapter
- **Decision**: NestJS v10+ com `@nestjs/platform-fastify` e Fastify v4/v5.
- **Rationale**: Atende rigorosamente ao item 2 e 3 de `.spec/01-architecture-spec.md`. O Fastify entrega até 2x mais vazão de requisições que o Express, mantendo a estrutura opinativa e modular do NestJS.
- **Alternatives Considered**: Express (rejeitado por desempenho e diretriz explícita da arquitetura).

### 2. ORM e Gerenciamento de Schemas
- **Decision**: Prisma ORM v5.15+ habilitando a preview feature `prismaSchemaFolder`.
- **Rationale**: Conforme especificado em `.spec/02-database-spec.md`, permite dividir os schemas em múltiplos arquivos `.prisma` dentro de `prisma/schemas/*.prisma` mantendo o arquivo global `prisma/schema.prisma`.
- **Alternatives Considered**: Schema monolítico único (rejeitado para evitar arquivos de milhares de linhas e facilidade de manutenção em projetos com IA).

### 3. Logger Estruturado e Rastreabilidade
- **Decision**: Integrar `pino` e `nestjs-pino` no Fastify.
- **Rationale**: Conforme `.spec/01-architecture-spec.md` (Seção 7), garante logging estruturado JSON de alta performance. Suporta formatação legível (`pino-pretty`) em desenvolvimento e JSON puro em produção, com mascaramento automático de campos sensíveis (`senha`, `password`, `token`, `authorization`) e propagação do `X-Request-ID`.
- **Alternatives Considered**: `console.log` ou `Winston` (rejeitados por performance e diretriz estrita da especificação).

### 4. Modelo de Erro e Envelope Pattern
- **Decision**: Implementar `GlobalExceptionFilter` (RFC 7807) e `TransformInterceptor` (Envelope JSON).
- **Rationale**: Conforme `.spec/03-api-contracts.md` (Seções 2 e 3). Todas as respostas de sucesso utilizam a estrutura `{ success: true, statusCode, message, data, meta }`, e falhas utilizam a RFC 7807 (`success: false`, `statusCode`, `error`, `message`, `details`, `path`, `timestamp`).
- **Alternatives Considered**: Retornos de status brutos do NestJS (rejeitados para uniformidade com clientes e frontends).

### 5. Segurança, Validação e Limitação de Taxa
- **Decision**: Usar `ValidationPipe` estrito do NestJS (`whitelist: true`, `forbidNonWhitelisted: true`), `@fastify/helmet` e `@fastify/rate-limit` com Redis.
- **Rationale**: Garante defesa em profundidade OWASP, rejeita payloads não homologados na borda da API e protege contra força bruta/DoS conforme `.spec/01-architecture-spec.md` (Seção 4).
- **Alternatives Considered**: Limitação de taxa em memória (rejeitada por não funcionar adequadamente em ambientes distribuídos/containerizados).

### 6. Testes Unitários e Integração
- **Decision**: Vitest como test runner primário para Use Cases e Testes E2E (via `supertest` ou cliente HTTP Fastify).
- **Rationale**: Conforme `.spec/01-architecture-spec.md` (Seção 5). Vitest oferece suporte nativo a TypeScript/ESM e velocidade extrema de execução.
- **Alternatives Considered**: Jest (rejeitado por velocidade de execução inferior e configuração mais complexa para ESM nativo).
