# Technical Research: Metadata UI Engine V2 & Dedicated Route Architecture

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/spec.md)
**Status**: Completed

## 1. Next.js App Router Dedicated Sub-Routes Architecture

### Routing Scheme
```text
apps/web/src/app/(admin)/admin/[entity]/
├── page.tsx                  # LISTAGEM (GET /api/proxy/admin/:entity)
├── new/
│   └── page.tsx              # CRIAÇÃO (GET /api/proxy/admin/:entity/schema + POST)
└── [id]/
    ├── page.tsx              # VISUALIZAÇÃO (GET /api/proxy/admin/:entity/:id)
    └── edit/
        └── page.tsx          # EDIÇÃO (GET /api/proxy/admin/:entity/:id + PATCH)
```

### Rationale
- Eliminates modal state management bugs and screen clutter.
- Enables browser history, deep linking, and lazy loading of relational datasets.

---

## 2. Polymorphic Field Engine Architecture

### Render Modes
Each field component supports 4 discrete rendering modes (`FieldRenderMode`):
1. `'list'`: Compact rendering inside table cells (badges, formatted text, truncated values).
2. `'view'`: Clean read-only presentation on detail view pages.
3. `'create'`: Form input rendering (hiding fields like `id` and `inativo`).
4. `'edit'`: Form input rendering (showing inactivate toggle, optional password, etc.).

### Registry Dispatcher (`FieldRenderer`)
```typescript
export const FIELD_REGISTRY: Record<UiComponentType, React.FC<FieldComponentProps>> = {
  'text': TextField,
  'number': NumberField,
  'password': PasswordField,
  'inativo-checkbox': InativoCheckboxField,
  'date': DateField,
  'relation-n-n': RelationNtoNField,
  'relation-1-n': RelationOneToNField,
};
```

---

## 3. Query Deduplication & Performance Strategy

### Relational Options Cache
- Relations like `/admin/perfis` are queried through `useQuery` with `staleTime: 1000 * 60 * 10` (10 minutes) and `gcTime: 1000 * 60 * 30` (30 minutes).
- When a table renders 50 user rows, TanStack Query executes exactly 1 HTTP GET request for `/admin/perfis`, sharing the cached options across all cells.
