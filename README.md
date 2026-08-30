# 🚀 Enterprise Monorepo & Dynamic Admin Platform

Monorepo empresarial de altíssima produtividade orquestrado com **pnpm workspaces** e **Turborepo**, unificando o Backend (**NestJS + Fastify + Prisma + Redis**), o Frontend (**Next.js App Router + Shadcn UI**) e a camada de contratos compartilhados (**@shared/contracts**).

---

## 🏛️ Topologia do Monorepo

```text
/ (Raiz do Monorepo)
├── .spec/                                   # Diretrizes imutáveis de arquitetura
├── docs/                                    # Documentação viva e indexada
├── apps/
│   ├── api/                                 # Backend: NestJS + Fastify + Prisma + Redis
│   │   ├── prisma/
│   │   │   └── schema/
│   │   ├── src/
│   │   └── package.json
│   │
│   └── web/                                 # Frontend: Next.js (App Router) + Shadcn UI + BFF Proxy
│       ├── src/
│       │   ├── app/
│       │   │   ├── (admin)/admin/[entity]/page.tsx
│       │   │   └── api/proxy/[...path]/route.ts
│       │   ├── components/admin/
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
└── AGENTS.md                                # Regras para agentes de IA
```

---

## 🛠️ Stack Tecnológica

| Componente | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Orquestrador Monorepo** | pnpm workspaces + Turborepo 2.x | Gerenciamento de pacotes, dependências isoladas e pipeline com cache |
| **Contratos Compartilhados** | `@shared/contracts` (tsup + Zod) | Single Source of Truth para tipos, DTOs e metadados compilados em CJS/ESM/DTS |
| **Backend API** | NestJS + FastifyAdapter + Prisma | API REST de alto desempenho com Fastify, Prisma ORM e envelopes padronizados |
| **Frontend Web** | Next.js 15 (App Router) + Tailwind | Frontend dinâmico com BFF proxy (`/api/proxy/[...]`), TanStack Query e Redux Toolkit |
| **Banco Relacional** | MySQL 8.0/9.x (InnoDB) | Persistência relacional |
| **Cache & RBAC** | Redis 7/8 | Controle de sessões e cache de permissões |
| **Runner de Testes** | Vitest | Execução ultrarrápida de suítes de testes unitários e de integração |

---

## ⚡ Comandos Rápidos do Monorepo

```bash
# 1. Instalar dependências em todos os workspaces
pnpm install

# 2. Compilar o pacote de contratos compartilhados
pnpm --filter @shared/contracts build

# 3. Compilar todos os apps e pacotes com Turborepo
pnpm build

# 4. Rodar a suíte de testes de todos os pacotes
pnpm test

# 5. Subir a stack completa com Docker Compose (MySQL, Redis, API, Web)
docker compose up -d
```

---

## 🔐 Frontend BFF & Dynamic Admin UI

* **BFF Proxy (`/api/proxy/[...path]`):** O Next.js intercepta as requisições do navegador, anexa o token de autenticação armazenado em cookies `httpOnly` seguros e repassa as chamadas ao backend interno (`http://api:3000/api/v1`).
* **Dynamic Entity Page (`/admin/[entity]`):** Busca metadados da entidade em `/api/proxy/admin/[entity]/meta` e renderiza automaticamente a tabela de dados (`DynamicDataTable`) e os formulários de criação/edição (`DynamicForm`).
