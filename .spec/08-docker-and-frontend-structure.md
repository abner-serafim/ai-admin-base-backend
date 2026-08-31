# 08 - ESPECIFICAÇÃO DE DOCKER DUAL-MODE, .ENV E ARQUITETURA DO NEXT.JS

Esta especificação estabelece os padrões para:
1. **Docker Dual-Mode:** Hot-Reload contínuo em desenvolvimento vs. Imagens otimizadas imutáveis em produção.
2. **Estratégia de Variáveis de Ambiente:** Isolamento seguro entre chamadas Server-Side e Client-Side no Next.js.
3. **Clean Architecture no Next.js:** Camada de `services` desacoplada e modularização estrita do `store` (Redux Toolkit).

---

## 1. Topologia de Orquestração Docker (Dev vs. Prod)

```text
/ (Raiz do Monorepo)
├── docker-compose.yml              # Ambiente de DESENVOLVIMENTO (Volumes montados + Watchers)
├── docker-compose.prod.yml         # Ambiente de PRODUÇÃO (Multi-stage build + Standalone)
├── apps/
│   ├── api/Dockerfile              # Multi-target: development / builder / runner
│   └── web/Dockerfile              # Multi-target: development / builder / runner

```

### A. Docker em Desenvolvimento (`docker-compose.yml`)

* **Premissa:** Alterações no código de `apps/api`, `apps/web` ou `packages/contracts` devem refletir instantaneamente sem necessidade de `docker compose build`.
* **Mecanismo:** Montagem de volumes locais com isolamento anônimo para `node_modules`, `.next` e `dist`.

```yaml
# docker-compose.yml (DEV)
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: enterprise_db
    ports:
      - "3306:3306"
    volumes:
      - mysql_dev_data:/var/lib/mysql

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  api:
    build:
      context: .
      dockerfile: ./apps/api/Dockerfile
      target: development
    command: pnpm --filter @apps/api start:dev
    ports:
      - "3001:3000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=mysql://root:root@mysql:3306/enterprise_db
      - REDIS_HOST=redis
      - REDIS_PORT=6379
    volumes:
      - .:/app
      - /app/node_modules
      - /app/apps/api/node_modules
      - /app/apps/api/dist
    depends_on:
      - mysql
      - redis

  web:
    build:
      context: .
      dockerfile: ./apps/web/Dockerfile
      target: development
    command: pnpm --filter @apps/web dev
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - INTERNAL_API_URL=http://api:3001/api/v1
      - NEXT_PUBLIC_APP_URL=http://localhost:3000
    volumes:
      - .:/app
      - /app/node_modules
      - /app/apps/web/node_modules
      - /app/apps/web/.next
    depends_on:
      - api

volumes:
  mysql_dev_data:

```

### B. Docker em Produção (`docker-compose.prod.yml`)

* **Premissa:** Build imutável, execução de binários compilados (NestJS `dist/main.js` e Next.js em modo `standalone`), sem volumes montados para código e sem watchers.

```yaml
# docker-compose.prod.yml (PROD)
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    volumes:
      - mysql_prod_data:/var/lib/mysql
    restart: always

  redis:
    image: redis:7-alpine
    restart: always

  api:
    build:
      context: .
      dockerfile: ./apps/api/Dockerfile
      target: runner
    ports:
      - "3001:3000"
    env_file:
      - ./apps/api/.env.production
    depends_on:
      - mysql
      - redis
    restart: always

  web:
    build:
      context: .
      dockerfile: ./apps/web/Dockerfile
      target: runner
    ports:
      - "3000:3000"
    env_file:
      - ./apps/web/.env.production
    depends_on:
      - api
    restart: always

volumes:
  mysql_prod_data:

```

---

## 2. Estratégia de Variáveis de Ambiente (.env)

### A. Separação de Escopos

* **Server-Side Exclusivo (BFF / Node.js Runtime):** Variáveis sem o prefixo `NEXT_PUBLIC_`. Nunca vazam para o bundle do browser.
* **Client-Side Público (Browser):** Variáveis com prefixo `NEXT_PUBLIC_`. Injetadas em tempo de build.

### B. Arquivo `apps/web/.env.example`

```env
# URL interna acessível apenas pelo Node.js do Next.js (Docker network ou localhost)
INTERNAL_API_URL=http://api:3001/api/v1

# URL pública da aplicação (usada para redirecionamentos e assets)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Configurações de Sessão e Cookies
AUTH_COOKIE_NAME=auth_token
AUTH_COOKIE_SECURE=false

```

---

## 3. Clean Architecture no Frontend Next.js (`apps/web`)

Para evitar Route Handlers inchados e lógica de rede acoplada a componentes, a camada de consumo é estritamente dividida:

```text
apps/web/src/
 ├── app/
 │    └── api/proxy/[...path]/route.ts  # Gateway BFF enxuto (apenas anexa Cookie/Header)
 ├── services/                          # Camada de Comunicação e Domínio (Clean Services)
 │    ├── http/
 │    │    ├── http-client.ts           # Wrapper base do Fetch com tipagem e unwrap
 │    │    └── bff-client.ts            # Cliente configurado para apontar para /api/proxy
 │    ├── auth/
 │    │    ├── auth.service.ts          # Métodos de login, logout e refresh
 │    │    └── auth.types.ts
 │    └── admin/
 │         ├── admin.service.ts         # Métodos genéricos: fetchMeta, list, create, update
 │         └── admin.types.ts
 ├── store/                             # Redux Toolkit Modular
 │    ├── index.ts                      # Root Store e RootState/AppDispatch
 │    ├── hooks.ts                      # useAppSelector e useAppDispatch tipados
 │    └── slices/                       # Slices isolados por domínio/responsabilidade
 │         ├── ui/
 │         │    ├── ui.slice.ts         # Sidebar, drawer, modais globais
 │         │    └── ui.types.ts
 │         └── admin-table/
 │              ├── admin-table.slice.ts # Seleções em lote, colunas visíveis temporárias
 │              └── admin-table.types.ts

```

---

## 4. Implementação dos Padrões Arquiteturais

### A. HTTP Client Base (`src/services/http/http-client.ts`)

```typescript
import { ApiSuccessResponse, ApiErrorResponse } from '@shared/contracts';

export class HttpClient {
  constructor(private readonly baseUrl: string) {}

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiSuccessResponse<T>> {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(url, { ...options, headers });
    const payload = await res.json();

    if (!res.ok || payload.success === false) {
      const error: ApiErrorResponse = payload;
      throw error;
    }

    return payload as ApiSuccessResponse<T>;
  }

  get<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(endpoint: string, body?: any, options?: RequestInit) {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const bffClient = new HttpClient('/api/proxy');

```

### B. Service de Domínio Admin (`src/services/admin/admin.service.ts`)

```typescript
import { bffClient } from '../http/http-client';
import { EntityMeta } from '@shared/contracts';

export class AdminService {
  static async getMetadata(entity: string): Promise<EntityMeta> {
    const res = await bffClient.get<EntityMeta>(`/admin/${entity}/meta`);
    return res.data;
  }

  static async listRecords<T>(entity: string, queryParams: string): Promise<{ data: T[]; meta: any }> {
    const res = await bffClient.get<T[]>(`/admin/${entity}?${queryParams}`);
    return { data: res.data, meta: res.meta };
  }

  static async createRecord<T>(entity: string, payload: any): Promise<T> {
    const res = await bffClient.post<T>(`/admin/${entity}`, payload);
    return res.data;
  }

  static async updateRecord<T>(entity: string, id: number | string, payload: any): Promise<T> {
    const res = await bffClient.put<T>(`/admin/${entity}/${id}`, payload);
    return res.data;
  }
}

```

### C. Redux Store Modularizado (`src/store/index.ts`)

```typescript
import { configureStore } from '@reduxjs/toolkit';
import { uiReducer } from './slices/ui/ui.slice';
import { adminTableReducer } from './slices/admin-table/admin-table.slice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    adminTable: adminTableReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

```

---

## 5. Diretrizes de Execução para IA e Agentes

1. **Nunca crie chamadas `fetch` brutas dentro de componentes ou hooks:** Sempre instancie ou adicione o método na pasta `src/services/`.
2. **Nunca adicione reducers em um arquivo único `store.ts`:** Cada novo estado de UI do Redux deve ter sua pasta dedicada em `src/store/slices/[nome]/` com seu `.slice.ts` e `.types.ts`.
3. **Persistência de Hot-Reload no Docker:** Nunca sugira `docker compose build` para testar alterações em código TypeScript/React em ambiente de desenvolvimento. O compose padrão monitora as alterações via volumes.
