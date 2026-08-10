# Data Model & Schema Specifications: User Auth & Admin Sync

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/004-user-auth-admin-sync/spec.md)
**Date**: 2026-08-10

## 1. Domain Models & Prisma Schema

```mermaid
erDiagram
    USUARIO {
        int id PK
        string nome
        string email UK
        string login UK
        string senha
        boolean inativo
        datetime criadoEm
    }

    PERFIL {
        int id PK
        string nome
        json permissoes
        datetime criadoEm
    }

    USUARIO_PERFIL {
        int usuarioId FK
        int perfilId FK
    }

    USUARIO_SESSOES {
        int id PK
        int usuarioId FK
        string tokenHash
        string ip
        string userAgent
        datetime loginEm
        datetime expiraEm
        boolean ativo
    }

    USUARIO ||--o{ USUARIO_PERFIL : "possui"
    PERFIL ||--o{ USUARIO_PERFIL : "atribuido"
    USUARIO ||--o{ USUARIO_SESSOES : "registra"
```

---

## 2. Entity Metadata Definitions

### `UsuarioAdminMetadata`
- `resource`: `'usuarios'`
- `modelName`: `'usuario'`
- `title`: `'Gestão de Usuários'`
- `permissionPrefix`: `'USUARIO'`
- `deleteMode`: `'soft'`
- `fields`:
  - `id`: number, primaryKey, readOnly
  - `nome`: string, required, searchable, filterable, sortable
  - `email`: string, required, searchable, filterable, zodValidation: `z.string().email()`
  - `login`: string, required, searchable, filterable
  - `senha`: string, required (hidden in list, hidden in detail output)
  - `perfis`: select (array of numbers), custom junction handler for `usuario_perfil`
  - `inativo`: boolean, filterable

### `PerfilAdminMetadata`
- `resource`: `'perfis'`
- `modelName`: `'perfil'`
- `title`: `'Gestão de Perfis e Permissões'`
- `permissionPrefix`: `'PERFIL'`
- `deleteMode`: `'soft'`
- `fields`:
  - `id`: number, primaryKey, readOnly
  - `nome`: string, required, searchable, filterable, sortable
  - `permissoes`: json, required (array of permission strings)
