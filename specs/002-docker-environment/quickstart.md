# Quickstart & Validation Guide: Docker Environment

**Feature**: Configuração de Ambiente Docker (Dev & Prod)
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/002-docker-environment/spec.md)

## Guia de Validação Rápida

### Validar Ambiente de Desenvolvimento

```bash
# 1. Subir containers de desenvolvimento
docker-compose up -d

# 2. Verificar status dos containers
docker-compose ps

# 3. Testar a rota de health check da API no container
curl -i http://localhost:3000/health
```

### Validar Ambiente de Produção

```bash
# 1. Derrubar ambiente dev
docker-compose down

# 2. Subir ambiente de produção especificando o arquivo com sufixo .prod
docker-compose -f docker-compose.prod.yml up -d --build

# 3. Verificar resposta em produção
curl -i http://localhost:3000/health
```
