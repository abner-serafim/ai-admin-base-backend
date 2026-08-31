# Quickstart Validation Guide: Metadata UI Engine V2

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/spec.md)

## Validation Checklist

### 1. List Page & Table Badges
1. Open `http://localhost:3000/admin/usuarios`.
2. Verify table columns:
   - `Status`: Green badge "Ativo" or red badge "Inativo".
   - `Perfis`: Badges with profile names (e.g. `[Administrador]`), never `[object Object]`.
   - `Ações`: Three buttons: "Visualizar", "Editar", "Excluir".

### 2. View Page
1. Click "Visualizar" on user ID 1 (`/admin/usuarios/1`).
2. Verify all viewable fields render in a clean read-only card.

### 3. Create Page
1. Click "Novo Registro" (`/admin/usuarios/new`).
2. Verify that `id` and `inativo` fields are NOT shown.
3. Verify that `perfis` renders a multi-select checkbox group.

### 4. Edit Page
1. Click "Editar" (`/admin/usuarios/1/edit`).
2. Verify that `inativo` checkbox is shown.
3. Verify that `senha` is optional.
