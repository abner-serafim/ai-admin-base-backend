# Canonical Monorepo Topology: Post-Cleanup State

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/007-monorepo-legacy-cleanup/spec.md)
**Status**: Completed

## 1. Canonical Root Layout

```text
/ (Raiz do Monorepo)
├── .agents/                                 # Antigravity agent skills and workflows
├── .spec/                                   # Diretrizes imutáveis de arquitetura (01 a 07)
├── .specify/                                # Spec-Kit memory, templates and configurations
├── docs/                                    # Documentação viva e indexada
├── specs/                                   # Especificações de features do Spec-Kit
│
├── apps/
│   ├── api/                                 # Backend: NestJS + Fastify + Prisma + Redis
│   │   ├── prisma/                          # Multi-file schemas e seed
│   │   ├── src/                             # Código-fonte do backend
│   │   ├── test/                            # Testes e2e e integração
│   │   ├── Dockerfile                       # Dockerfile do backend
│   │   ├── package.json                     # @apps/api
│   │   ├── tsconfig.json                    # TypeScript config do backend
│   │   ├── vitest.config.ts                 # Test config
│   │   └── vitest.config.e2e.ts             # E2E test config
│   │
│   └── web/                                 # Frontend: Next.js (App Router) + Shadcn UI
│       ├── src/                             # App router, components, store
│       ├── Dockerfile                       # Dockerfile do frontend
│       ├── package.json                     # @apps/web
│       ├── next.config.js                   # Next.js config
│       ├── tailwind.config.js               # Tailwind config
│       ├── postcss.config.js                # PostCSS config
│       └── tsconfig.json                    # TypeScript config do web
│
├── packages/
│   └── contracts/                           # Pacote SSOT: Zod Schemas, Tipos e Metadados
│       ├── src/                             # common, metadata, entities
│       ├── dist/                            # CJS, ESM, DTS compiled artifacts
│       ├── package.json                     # @shared/contracts
│       └── tsconfig.json                    # TypeScript config do contracts
│
├── pnpm-workspace.yaml                      # Configuração de workspaces
├── turbo.json                               # Pipeline de builds e cache
├── docker-compose.yml                       # Orquestração dev (MySQL, Redis, API, Web)
├── docker-compose.prod.yml                  # Orquestração prod
├── package.json                             # Scripts globais do monorepo
├── pnpm-lock.yaml                           # Lockfile oficial do pnpm
├── AGENTS.md                                # Regras para IA no monorepo
├── README.md                                # Documentação geral do monorepo
├── .gitignore                               # Padrões de ignore do git
└── .dockerignore                            # Padrões de ignore do docker
```
