# 👤 MÓDULO DE DOMÍNIO: USUÁRIOS & PERFIS

## Localização no Código: `src/modules/usuarios/` e `src/modules/perfis/`
## Schema do Banco: `prisma/schema/usuarios.prisma`

### Descrição
Gerencia o cadastro, edição, inativação temporária e remoção lógica (soft delete) de usuários e perfis através do **Metadata-Driven Admin Engine**, com suporte a sincronização automática de perfis (`perfis: [1, 2]`) na tabela de junção `usuario_perfil` e sincronização em tempo real das permissões no Redis.

### Endpoints Principais (Admin Engine)
- `GET /api/v1/admin/usuarios/schema` & `GET /api/v1/admin/perfis/schema`: Schema discovery de metadados.
- `GET /api/v1/admin/usuarios` & `GET /api/v1/admin/perfis`: Listagem com ordenação, filtros e busca.
- `POST /api/v1/admin/usuarios`: Criação com validação Zod e sincronização de perfis e permissões Redis.
- `PATCH /api/v1/admin/usuarios/:id`: Edição parcial com atualização automática de perfis e permissões Redis.
- `DELETE /api/v1/admin/usuarios/:id`: Soft delete.

### Regras de Negócio Críticas
- Um usuário inativo (`inativo = true`) não consegue autenticar no módulo de Auth.
- Ao alterar perfis de um usuário ou editar as permissões de um perfil, a chave `user:{id}:permissions` no Redis é atualizada automaticamente em tempo real.
