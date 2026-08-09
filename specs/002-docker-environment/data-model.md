# Data Model & Configuration Schemas: Ambiente Docker

**Feature**: Configuração de Ambiente Docker
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/002-docker-environment/spec.md)

## Entidades e Serviços Docker Compose

### 1. Serviço `api` (Dev vs Prod)
- **Base Image**: `node:26-alpine3.23`
- **Environment**:
  - `NODE_ENV`: `development` (no compose dev) | `production` (no compose prod)
  - `PORT`: `3000`
  - `DATABASE_URL_WRITE`: `mysql://root:root@mysql:3306/app_db`
  - `DATABASE_URL_READ`: `mysql://root:root@mysql:3306/app_db`
  - `REDIS_HOST`: `redis`
  - `REDIS_PORT`: `6379`
- **Ports**: `3000:3000`

### 2. Serviço `mysql`
- **Image**: `mysql:9.7`
- **Environment**:
  - `MYSQL_ROOT_PASSWORD`: `root`
  - `MYSQL_DATABASE`: `app_db`
- **Ports**: `3306:3306`
- **Volumes**: `mysql_data:/var/lib/mysql`

### 3. Serviço `redis`
- **Image**: `redis:8.10-alpine`
- **Command**: `redis-server --save 60 1 --loglevel notice`
- **Ports**: `6379:6379`
- **Volumes**: `redis_data:/data`
