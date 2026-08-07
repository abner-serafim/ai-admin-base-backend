# 👤 MÓDULO DE DOMÍNIO: USUÁRIOS

## Localização no Código: `src/modules/usuarios/`
## Schema do Banco: `prisma/schemas/usuarios.prisma`

### Descrição
Gerencia o cadastro, edição, inativação temporária e remoção lógica (soft delete) de usuários e atribuição de perfis de acesso.

### Endpoints Principais
- `GET /api/v1/usuarios`: Lista usuários com paginação (ignora deletados).
- `POST /api/v1/usuarios`: Cria um novo usuário.
- `PATCH /api/v1/usuarios/:id/inativar`: Inativa/Ativa temporariamente um usuário (`inativo = true/false`).
- `DELETE /api/v1/usuarios/:id`: Executa Soft Delete preenchendo o campo `deletadoEm`.

### Regras de Negócio Críticas
- Um usuário inativo não consegue autenticar no módulo de Auth.
- Ao alterar o perfil de um usuário, a chave `user:{id}:permissions` no Redis deve ser invalidada/atualizada.
