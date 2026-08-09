# Phase 0 Research: Configuração de Ambiente Docker (Dev & Prod)

**Feature**: Configuração de Ambiente Docker com Node 26 + Alpine 3.23, MySQL 9.7 e Redis 8.10
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/002-docker-environment/spec.md)

## Decisions and Technical Choices

### 1. Imagens de Infraestrutura (MySQL e Redis)
- **Decision**: MySQL `mysql:9.7` (ou tag compatível `mysql:9`) e Redis `redis:8.10-alpine` (ou `redis:8-alpine`).
- **Rationale**: Atende exatamente à especificação solicitada pelo usuário. Garante paridade com os motores relacionais e de in-memory cache em container.
- **Alternatives Considered**: Versões genéricas `mysql:latest` ou `redis:7` (rejeitadas para aderir com precisão aos requisitos declarados).

### 2. Imagem da API Node.js e SO Base
- **Decision**: `node:26-alpine3.23` (Multi-stage build).
- **Rationale**: Alpine 3.23 fornece uma base Linux minimalista e segura. Node.js 26 provê o runtime atualizado. O build multi-stage separa dependências de compilação e execução.
- **Alternatives Considered**: Ubuntu / Debian-slim (rejeitados pelo tamanho maior da imagem final).

### 3. Separação de Arquivos Compose (Dev vs Prod)
- **Decision**:
  - `docker-compose.yml`: Ambiente de desenvolvimento com live-reload/watch mode e bind-mounts.
  - `docker-compose.prod.yml`: Ambiente de produção rodando o artefato final compilado (`node dist/main`) sem bind mounts de código local.
- **Rationale**: Separação clara de responsabilidades conforme exigido pela especificação do usuário.
- **Alternatives Considered**: Sobrescrita com múltiplos arquivos `-f docker-compose.yml -f docker-compose.override.yml` (rejeitada pois o usuário especificou expressamente o sufixo `.prod`).
