# 07 - ESPECIFICAÇÃO DE ARQUITETURA MONOREPO & CONTRACTS

Esta especificação define a transição do projeto para uma arquitetura **Monorepo** estruturada via **pnpm workspaces** e **Turborepo**, unificando o Backend (NestJS), o Frontend (Next.js Admin) e a camada de contratos compartilhados (`@shared/contracts`).

---

## 1. Topologia do Monorepo

```text
/ (Raiz do Monorepo)
├── .spec/                                   # Diretrizes imutáveis de arquitetura
├── docs/                                    # Documentação viva e indexada
├── apps/
│   ├── api/                                 # Backend: NestJS + Fastify + Prisma + Redis
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── schemas/
│   │   ├── src/
│   │   └── package.json
│   │
│   └── web/                                 # Frontend: Next.js (App Router) + Shadcn UI
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/
│       │   │   ├── (admin)/
│       │   │   │   └── admin/[entity]/page.tsx
│       │   │   └── api/proxy/[...path]/route.ts
│       │   ├── components/ui/
│       │   └── store/
│       └── package.json
│
├── packages/
│   └── contracts/                           # Pacote SSOT: Zod Schemas, Tipos e Metadados
│       ├── src/
│       │   ├── common/                      # Envelopes REST, RFC 7807, Paginação
│       │   ├── metadata/                    # FieldMeta, EntityMeta, Types
│       │   └── entities/                    # Schemas Zod de Usuários, Perfis, etc.
│       ├── package.json
│       └── tsconfig.json
│
├── pnpm-workspace.yaml                      # Configuração de workspaces
├── turbo.json                               # Pipeline de builds e cache
├── docker-compose.yml                       # Orquestração (MySQL, Redis, API, Web)
├── package.json                             # Dependências raiz e scripts globais
├── AGENTS.md                                # Regras para IA no contexto Monorepo
└── README.md

```

---

## 2. Configuração de Workspaces e Orquestração

### A. `pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'packages/*'

```

### B. `turbo.json` (Pipeline de Tarefas)

```json
{
  "$schema": "[https://turbo.build/schema.json](https://turbo.build/schema.json)",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "!.next/cache/**", "dist/**"]
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "lint": {
      "outputs": []
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}

```

### C. Root `package.json`

```json
{
  "name": "enterprise-monorepo-root",
  "private": true,
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "clean": "turbo run clean && rm -rf node_modules",
    "docker:up": "docker-compose up -d",
    "docker:down": "docker-compose down",
    "db:migrate": "pnpm --filter @apps/api exec prisma migrate dev"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.5.0",
    "prettier": "^3.3.0"
  },
  "packageManager": "pnpm@9.0.0"
}

```

---

## 3. Pacote `@shared/contracts` (Single Source of Truth)

O pacote `@shared/contracts` é o contrato estrito entre a API e a UI. Toda tipagem e validação transita por ele.

### A. `packages/contracts/package.json`

```json
{
  "name": "@shared/contracts",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts",
    "dev": "tsup src/index.ts --format cjs,esm --dts --watch"
  },
  "dependencies": {
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "tsup": "^8.2.0",
    "typescript": "^5.5.0"
  }
}

```

### B. Contratos Transversais (`packages/contracts/src/common/`)

```typescript
// packages/contracts/src/common/envelope.ts
export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    timestamp: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string;
  details?: Array<{ field: string; issue: string }>;
  path: string;
  timestamp: string;
}

```

### C. Contratos de Metadados do Admin (`packages/contracts/src/metadata/`)

```typescript
// packages/contracts/src/metadata/admin.ts
export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'json';

export interface FieldMeta {
  name: string;
  label: string;
  type: FieldType;
  sortable?: boolean;
  filterable?: boolean;
  creatable?: boolean;
  editable?: boolean;
  required?: boolean;
  options?: Array<{ label: string; value: any }>;
}

export interface EntityMeta {
  route: string;
  modelName: string;
  title: string;
  primaryKey: string;
  permissionPrefix: string;
  fields: FieldMeta[];
}

```

---

## 4. Integração das Aplicações

### A. Backend (`apps/api`)

* Adiciona `@shared/contracts: "workspace:*"` no `package.json`.
* O `AdminService` consome `EntityMeta` e `FieldMeta` para construir filtros dinâmicos no Prisma.
* Os interceptors e exception filters implementam `ApiSuccessResponse` e `ApiErrorResponse`.

### B. Frontend (`apps/web`)

* Adiciona `@shared/contracts: "workspace:*"` no `package.json`.
* **Dual-State Engine:**
* `TanStack Query`: Consome `ApiSuccessResponse<T>` e faz deduplicação/cache de listagens e metadados.
* `Redux Toolkit`: Controla drawer, visibilidade da sidebar e modais.


* **BFF (Node.js Gateway):**
* Rota `app/api/proxy/[...path]/route.ts` intercepta chamadas do front, anexa o JWT armazenado em cookie `httpOnly` e repassa para o `apps/api`.


* **UI & Shadcn:**
* Página `/admin/[entity]/page.tsx` busca metadados em `/api/proxy/admin/[entity]/meta` e renderiza automaticamente a tabela (`DynamicDataTable`) e o formulário (`DynamicForm`).



---

## 5. Orquestração Docker Multi-App

```yaml
# docker-compose.yml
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
      - mysql_data:/var/lib/mysql

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  api:
    build:
      context: .
      dockerfile: ./apps/api/Dockerfile
    ports:
      - "3001:3000"
    environment:
      - DATABASE_URL=mysql://root:root@mysql:3306/enterprise_db
      - REDIS_HOST=redis
    depends_on:
      - mysql
      - redis

  web:
    build:
      context: .
      dockerfile: ./apps/web/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - BACKEND_INTERNAL_URL=http://api:3000/api/v1
    depends_on:
      - api

volumes:
  mysql_data:

```

---

## 6. Diretrizes de Execução para Agentes e IA (Regras Monorepo)

1. **Filtro Estrito de Pacote:** Nunca execute scripts genéricos na raiz se eles pertencerem a um pacote. Use o comando com filtro do pnpm:
* *Migrations:* `pnpm --filter @apps/api exec prisma migrate dev`
* *Testes da API:* `pnpm --filter @apps/api test`
* *Testes do Web:* `pnpm --filter @apps/web test`


2. **Ciclo de Atualização de Contratos:**
* Ao criar ou alterar uma entidade, atualize primeiramente `packages/contracts/src/`.
* Execute o build do pacote: `pnpm --filter @shared/contracts build`.
* Em seguida, aplique as mudanças no `apps/api` e `apps/web`.



```
