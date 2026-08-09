# Infrastructure Contracts: Docker Compose Profiles

**Feature**: Configuração de Ambiente Docker

## 1. Contrato do Ambiente de Desenvolvimento (`docker-compose.yml`)

```bash
# Execução padrão em desenvolvimento
docker-compose up -d

# Execução com rebuild de dev
docker-compose up -d --build
```

- **Características**:
  - Utiliza `Dockerfile` com stage `development`
  - Instala dependências de dev (`npm install`)
  - Executa `npm run start:dev`
  - Monta volumes de código local `./src:/app/src`

---

## 2. Contrato do Ambiente de Produção (`docker-compose.prod.yml`)

```bash
# Execução explícita em produção
docker-compose -f docker-compose.prod.yml up -d --build
```

- **Características**:
  - Utiliza `Dockerfile` com stage `production` (multi-stage build)
  - Instala apenas dependências de produção (`npm prune --production`)
  - Compila a aplicação (`npm run build`)
  - Executa `node dist/main`
  - Não possui bind-mounts de código local
