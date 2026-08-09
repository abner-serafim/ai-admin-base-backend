# Quickstart & Validation Guide: Estrutura Base Backend

**Feature**: Estrutura Base Backend NestJS
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/001-estrutura-base-backend/spec.md)

## Guia de Validação Rápidas

### Pré-requisitos
- Node.js LTS (v20+)
- Docker & Docker Compose (para banco MySQL e Redis local)

### Passo 1: Inicialização do Ambiente e Dependências

```bash
# Garantir versão do Node se nvm estiver disponível
nvm use

# Instalar dependências
npm install

# Subir containers de banco MySQL e Redis
docker-compose up -d

# Executar migrations do Prisma
npx prisma migrate dev
```

### Passo 2: Execução da Aplicação e Servidor HTTP

```bash
# Rodar em ambiente de desenvolvimento
npm run start:dev
```

### Passo 3: Testes Automatizados (Vitest)

```bash
# Executar testes unitários dos Use Cases
npm run test

# Executar testes E2E / Integração
npm run test:e2e
```

### Passo 4: Validação Manual dos Endpoints

```bash
# 1. Teste de Health Check
curl -i http://localhost:3000/health

# Deve retornar HTTP 200 OK com cabeçalho X-Request-ID e JSON de status.

# 2. Teste de Rota Inexistente (RFC 7807)
curl -i http://localhost:3000/api/v1/rota-inexistente

# Deve retornar HTTP 404 Not Found no formato RFC 7807.
```
