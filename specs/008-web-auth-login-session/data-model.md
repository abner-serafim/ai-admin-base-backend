# Data Model & Session Contracts: Web Authentication

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/spec.md)
**Status**: Completed

## 1. Authentication Schemas & DTOs

### `LoginCredentialsSchema`
```typescript
import { z } from 'zod';

export const LoginCredentialsSchema = z.object({
  login: z.string().min(1, 'Login é obrigatório'),
  senha: z.string().min(1, 'Senha é obrigatória'),
});

export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;
```

### `AuthResponseData`
```typescript
export interface AuthUserPayload {
  id: number;
  nome: string;
  login: string;
  email: string;
  perfis: number[];
  permissoes: string[];
}

export interface AuthSuccessData {
  accessToken: string;
  refreshToken?: string;
  usuario: AuthUserPayload;
}
```

---

## 2. Cookie Specifications

| Property | Value | Description |
|---|---|---|
| **Cookie Name** | `session_token` | JWT Access Token |
| **HttpOnly** | `true` | Inaccessible to document.cookie (XSS immune) |
| **SameSite** | `Lax` | CSRF protection for top-level navigations |
| **Path** | `/` | Available across all BFF and page routes |
| **Secure** | `process.env.NODE_ENV === 'production'` | HTTPS only in production |
