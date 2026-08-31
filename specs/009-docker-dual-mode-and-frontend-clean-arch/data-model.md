# Data Model & State Architecture: Docker Dual-Mode & Frontend Clean Arch

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/009-docker-dual-mode-and-frontend-clean-arch/spec.md)
**Status**: Completed

## 1. Redux Modular State Models

### `UiState` (`src/store/slices/ui/ui.types.ts`)
```typescript
import { AuthUserPayload } from '@shared/contracts';

export interface UiState {
  sidebarOpen: boolean;
  drawerOpen: boolean;
  activeEntity: string | null;
  user: AuthUserPayload | null;
}
```

### `AdminTableState` (`src/store/slices/admin-table/admin-table.types.ts`)
```typescript
export interface AdminTableState {
  selectedRowIds: Record<string, (number | string)[]>;
  visibleColumns: Record<string, string[]>;
  pageSizes: Record<string, number>;
}
```

---

## 2. Frontend Services Architecture

```text
apps/web/src/services/
├── http/
│   ├── http-client.ts       # Base generic HTTP client with envelope unwrapping
│   └── bff-client.ts        # Exported bffClient instance pointing to /api/proxy
├── auth/
│   ├── auth.service.ts      # AuthService calling /api/proxy/auth/*
│   └── auth.types.ts        # Service input/output type contracts
└── admin/
    ├── admin.service.ts     # AdminService calling /api/proxy/admin/*
    └── admin.types.ts       # List/mutation type contracts
```

---

## 3. Environment Variables Specification

### `apps/web/.env.example`
```env
# URL interna acessível apenas pelo Node.js do Next.js (Docker network ou localhost)
INTERNAL_API_URL=http://api:3000

# URL pública da aplicação (usada para redirecionamentos e assets)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Configurações de Sessão e Cookies
AUTH_COOKIE_NAME=session_token
AUTH_COOKIE_SECURE=false
```

### `apps/api/.env.example`
```env
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
DATABASE_URL=mysql://root:root@mysql:3306/enterprise_db
DATABASE_URL_WRITE=mysql://root:root@mysql:3306/enterprise_db
DATABASE_URL_READ=mysql://root:root@mysql:3306/enterprise_db
REDIS_HOST=redis
REDIS_PORT=6379
JWT_SECRET=super-secret-jwt-key-change-in-production
```
