# 🚀 Enterprise Monorepo & Dynamic Admin Platform

Monorepo empresarial de altíssima produtividade orquestrado com **pnpm workspaces** e **Turborepo**, unificando o Backend (**NestJS + Fastify + Prisma + Redis**), o Frontend (**Next.js 15 App Router + Shadcn UI + TanStack Query + Redux Toolkit**) e a camada de contratos compartilhados (**@shared/contracts**).

---

## 🏛️ Topologia do Monorepo

```text
/ (Raiz do Monorepo)
├── .spec/                                   # Diretrizes imutáveis de arquitetura
├── docs/                                    # Documentação viva indexada (como-usar.md, modules/, core/)
├── apps/
│   ├── api/                                 # Backend: NestJS + Fastify + Prisma + Redis
│   │   ├── prisma/schema/                   # Schemas particionados do Prisma
│   │   ├── src/                             # Core transversal e módulos de domínio
│   │   └── package.json
│   │
│   └── web/                                 # Frontend: Next.js 15 (App Router) + Shadcn UI + BFF Proxy
│       ├── src/
│       │   ├── app/
│       │   │   ├── (auth)/login/            # Página de login com validação Zod
│       │   │   ├── (admin)/admin/[entity]/  # Roteamento dedicado (listagem, /new, /[id], /[id]/edit)
│       │   │   └── api/proxy/[...path]/     # BFF Proxy com cookies de sessão httpOnly
│       │   ├── components/
│       │   │   ├── ui/                      # Shadcn UI (Button, Tooltip, AlertDialog)
│       │   │   ├── admin/                   # DynamicDataTable e DynamicForm
│       │   │   └── dynamic-admin/fields/    # Motor polimórfico de campos (FieldRenderer)
│       │   ├── services/                    # Camada de serviços HTTP isolada (bffClient)
│       │   └── store/                       # Redux Toolkit modularizado
│       ├── AGENTS.md                        # Guia oficial do framework Next.js
│       └── package.json
│
├── packages/
│   └── contracts/                           # Pacote SSOT: Zod Schemas, Tipos e Metadados
│       ├── src/
│       │   ├── common/                      # Envelopes REST, RFC 7807, Paginação
│       │   ├── metadata/                    # FieldMeta, EntityMeta, Types, RelationConfig
│       │   └── entities/                    # Schemas Zod de Usuários, Perfis, etc.
│       ├── package.json
│       └── tsconfig.json
│
├── pnpm-workspace.yaml                      # Configuração de workspaces
├── turbo.json                               # Pipeline de builds e cache
├── docker-compose.yml                       # Orquestração Dev (MySQL, Redis, API, Web, phpMyAdmin)
├── docker-compose.prod.yml                  # Orquestração Prod com multi-stage builds
├── package.json                             # Dependências raiz e scripts globais
└── AGENTS.md                                # Regras e diretrizes para agentes de IA
```

---

## 🛠️ Stack Tecnológica

| Componente | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Orquestrador Monorepo** | pnpm workspaces + Turborepo 2.x | Gerenciamento de pacotes, dependências isoladas e pipeline com cache |
| **Contratos Compartilhados** | `@shared/contracts` (tsup + Zod) | Single Source of Truth para tipos, DTOs e metadados compilados em CJS/ESM/DTS |
| **Backend API** | NestJS + FastifyAdapter + Prisma | API REST de alto desempenho com Fastify, Prisma ORM e envelopes padronizados |
| **Frontend Web** | Next.js 15 (App Router) + Tailwind | Frontend dinâmico com BFF proxy (`/api/proxy/[...]`), TanStack Query e Redux Toolkit |
| **Componentes de UI** | Shadcn UI + Radix UI + Lucide | Botões compactos, Tooltips, Modais de confirmação (`AlertDialog`) e formulários |
| **Banco Relacional** | MySQL 8.0/9.x (InnoDB) | Persistência relacional com migrations automáticas via Prisma |
| **Cache & RBAC** | Redis 7/8 | Controle de sessões e cache de permissões granulares |
| **Banco Admin (Dev)** | phpMyAdmin (Porta 8080) | Interface visual de gestão do banco de dados no ambiente de desenvolvimento |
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

# 5. Subir a stack completa em desenvolvimento (MySQL, Redis, API, Web, phpMyAdmin)
docker compose up -d

# 6. Subir a stack completa em produção
docker compose -f docker-compose.prod.yml up -d --build
```

---

## 🔐 Destaques Arquiteturais do Frontend & Admin UI

* **BFF Proxy (`/api/proxy/[...path]`):** O Next.js intercepta as requisições do navegador, anexa o token de autenticação armazenado em cookies `httpOnly` seguros e repassa as chamadas ao backend interno (`http://api:3000/api/v1`).
* **Roteamento Dedicado por Entidade:**
  - Listagem: `/admin/[entity]` com ações de ícones compactos (`Eye`, `Pencil`, `Trash2`), tooltips e badges de status/relacionais.
  - Criação: `/admin/[entity]/new` com campos `id` e `inativo` ocultados.
  - Visualização: `/admin/[entity]/[id]` com detalhes em modo somente-leitura.
  - Edição: `/admin/[entity]/[id]/edit` com toggle de inativação e preservação de senha.
* **Motor Polimórfico de Metadados (`FieldRenderer`):** Despachador de componentes que reage aos 4 modos de ciclo de vida (`list`, `view`, `create`, `edit`), incluindo seleção de relações NxN com cache de 10 minutos via TanStack Query.
* **Segurança e UX de Senhas:**
  - Proteção anti-autofill com `autoComplete="new-password"`.
  - Checklist interativo em tempo real ("colinha") validando 5 critérios de segurança lado a lado com a confirmação de senha.
  - Omissão automática de senhas vazias em payloads de atualização para não resetar credenciais existentes.
