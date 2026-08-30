# Quickstart Validation Guide: Web Authentication & Login Flow

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/008-web-auth-login-session/spec.md)

## Validation Scenarios

### 1. Root Redirection Test
```bash
# Requesting root should return redirect (307/308) to /login
curl -I http://localhost:3000/
# Expect: Location: /login
```

### 2. Login Flow Test
1. Open browser at `http://localhost:3000/login`.
2. Input credentials:
   - **Login**: `admin`
   - **Senha**: `admin`
3. Click "Entrar".
4. **Expected Outcome**: Browser establishes `session_token` cookie and navigates to `http://localhost:3000/admin/usuarios` displaying the dynamic admin table.

### 3. Logout Flow Test
1. While logged in at `http://localhost:3000/admin/usuarios`, click the "Sair" button in the header.
2. **Expected Outcome**: Session cookie is cleared, and user is redirected back to `http://localhost:3000/login`.
