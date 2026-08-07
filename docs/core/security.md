# 🛡️ RECURSO CORE: SEGURANÇA E RBAC (REDIS)

## Localização no Código: `src/core/security/`

### Descrição
Implementa a camada de autenticação stateless (JWT) e autorização granular baseada em papéis (RBAC) consultando o Redis.

### Principais Funcionalidades
- **RbacGuard:** Guard global do NestJS que intercepta requisições marcadas com o decorator `@Permissions('MODULO:ACAO')`.
- **Validação no Redis:** Realiza a consulta `SISMEMBER user:{id}:permissions "MODULO:ACAO"` em tempo sub-milissegundo.
- **Hasher Service:** Abstração para geração e verificação de hashes de senha utilizando Argon2id.
