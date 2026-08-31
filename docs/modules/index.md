# 📁 Catálogo de Módulos de Domínio (`apps/api/src/modules/`)

Este índice lista todos os módulos de negócio implementados no backend e gerenciados pelo motor de administração dinâmico.

---

## 📑 Módulos Disponíveis

| Módulo | Recurso REST | Documentação | Responsabilidade Principal |
|---|---|---|---|
| **Usuários** | `/admin/usuarios` | [usuarios.md](file:///home/links/dev/admin/base/docs/modules/usuarios.md) | Gestão de operadores, credenciais, validação de senha e vínculos NxN de perfis |
| **Perfis de Acesso** | `/admin/perfis` | [perfis.md](file:///home/links/dev/admin/base/docs/modules/perfis.md) | Gestão de perfis e permissões RBAC do sistema |
| **Autenticação** | `/auth` | [auth.md](file:///home/links/dev/admin/base/docs/modules/auth.md) | Login JWT, emissão de cookies de sessão httpOnly e logout |
| **Health Check** | `/health` | [health.md](file:///home/links/dev/admin/base/docs/modules/health.md) | Diagnóstico e integridade da infraestrutura (MySQL, Redis) |
