# 🔑 MÓDULO DE DOMÍNIO: AUTHENTICATION (AUTH)

## Localização no Código: `apps/api/src/modules/auth/` & `apps/web/src/services/auth/`

### Descrição
Responsável pela autenticação de usuários via Argon2id, emissão de tokens JWT (Access & Refresh), controle e auditoria de sessões ativas na tabela `usuario_sessoes`, cookies seguros httpOnly no BFF do Next.js e sincronização em tempo real das permissões no Redis (`user:{id}:permissions`).

### Endpoints Principais
- `POST /api/v1/auth/login`: Autentica credenciais, retorna JWT, cria registro em `usuario_sessoes` com IP e User-Agent e popula permissões no Redis.
- `POST /api/v1/auth/refresh_token`: Renova os tokens para sessões ativas.
- `POST /api/v1/auth/logout`: Revoga a sessão ativa em `usuario_sessoes` e limpa as permissões no Redis.

### Camada Frontend (BFF)
- `POST /api/proxy/auth/login`: Interceptado pelo Next.js para gravar cookie `session_token` httpOnly.
- `POST /api/proxy/auth/logout`: Limpa cookie de sessão e chama endpoint de logout.

### Módulos/Recursos Relacionados
- Core Security (`docs/core/security.md`)
- Core Admin Engine (`docs/core/admin-engine.md`)
- Módulo de Usuários (`docs/modules/usuarios.md`)
