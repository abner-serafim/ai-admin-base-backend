# 🔑 MÓDULO DE DOMÍNIO: AUTHENTICATION (AUTH)

## Localização no Código: `src/modules/auth/`

### Descrição
Responsável pela autenticação de usuários, emissão de tokens JWT e carregamento/invalidação das permissões no Redis.

### Endpoints Principais
- `POST /api/v1/auth/login`: Autentica credenciais, retorna JWT e popula as chaves de permissão do usuário no Redis.
- `POST /api/v1/auth/refresh`: Renova o token de acesso.

### Módulos/Recursos Relacionados
- Core Security (`docs/core/security.md`)
- Módulo de Usuários (`docs/modules/usuario.md`)
