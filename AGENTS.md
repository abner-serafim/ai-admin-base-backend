# 🤖 DIRETRIZES PARA AGENTES DE IA (AGENTS.md)

Este documento contém regras rígidas de execução para agentes de IA autônomos e assistentes de código (Cursor, Windsurf, Devin, Cline, Antigravity, etc.) operando neste repositório.

**⚠️ Você deve ler e seguir rigorosamente estas instruções ANTES de sugerir ou executar qualquer comando ou alteração de código.**

---

## 1. Regra de Preservação de Arquivos de Terceiros
- **⚠️ NUNCA ALTERE O ARQUIVO `apps/web/AGENTS.md`:** Este arquivo é o guia oficial de referência do framework Next.js e deve ser mantido 100% intacto.
- Todas as regras do monorepo, padrões de arquitetura, diretrizes de frontend e backend devem ser registradas **estritamente neste arquivo raiz (`/AGENTS.md`)** e em `docs/como-usar.md`.

---

## 2. Topologia Monorepo & Workspaces

Este repositório é um **Monorepo** orquestrado por **pnpm workspaces** e **Turborepo**:
- `apps/api`: Backend (NestJS + Fastify + Prisma + Redis).
- `apps/web`: Frontend (Next.js 15 App Router + Shadcn UI + BFF Proxy + TanStack Query + Redux Toolkit).
- `packages/contracts`: Single Source of Truth (`@shared/contracts` - Zod schemas, tipos e metadados compilados com tsup).

### Regras de Execução com Filtro de Pacote (pnpm):
- **NUNCA** execute scripts genéricos na raiz se eles pertencerem a um app específico. Utilize sempre o filtro de pacote:
  - *Build de Contratos:* `pnpm --filter @shared/contracts build`
  - *Migrations:* `pnpm --filter @apps/api exec prisma migrate dev`
  - *Testes da API:* `pnpm --filter @apps/api test`
  - *Testes do Web:* `pnpm --filter @apps/web test`
  - *Build Geral:* `pnpm build` (executa via Turborepo)

### Ciclo de Atualização de Contratos (`@shared/contracts`):
1. Ao criar ou alterar uma entidade, DTO, schema Zod ou metadados de administração, atualize primeiramente `packages/contracts/src/`.
2. Execute o build do pacote de contratos: `pnpm --filter @shared/contracts build`.
3. Aplique as mudanças em `apps/api` e `apps/web` consumindo `@shared/contracts`.

---

## 3. Regra de Isolamento de Contexto & Governança de Documentação
Para economizar a janela de contexto e evitar alucinações:
- **NÃO** faça varredura indiscriminada por toda a base de código do projeto (`apps/**/src/**/*`).
- Consulte primeiramente o arquivo [`docs/index.md`](file:///home/links/dev/admin/base/docs/index.md) e o manual [`docs/como-usar.md`](file:///home/links/dev/admin/base/docs/como-usar.md).
- Carregue para o contexto apenas os arquivos do módulo ou recurso transversal específico que você precisa alterar e as especificações centrais da pasta `.spec/`.

---

## 4. Padrões de Frontend (`apps/web`)

1. **Roteamento Dedicado no App Router:**
   - Listagem: `/admin/[entity]/page.tsx`
   - Criação: `/admin/[entity]/new/page.tsx`
   - Visualização: `/admin/[entity]/[id]/page.tsx`
   - Edição: `/admin/[entity]/[id]/edit/page.tsx`
2. **Camada de Serviços Obrigatória:**
   - 0% `fetch()` direto em componentes UI. Todas as chamadas usam `src/services/` (`bffClient`, `AuthService`, `AdminService`).
3. **Motor Polimórfico de Metadados (`FieldRenderer`):**
   - Responde dinamicamente aos modos `list`, `view`, `create`, `edit`.
   - `InativoCheckboxField`: Badges de status em tabela/visualização e checkbox na edição.
   - `RelationNtoNField`: Badges relacionais e multi-select com cache global de 10 min via TanStack Query.
4. **Política de Senhas & Anti-Autofill:**
   - Todos os inputs de senha possuem `autoComplete="new-password"`.
   - Checklist interativo ("colinha") validando 5 critérios (comprimento, maiúscula, minúscula, número e caractere especial).
   - Em modo `edit`, campos de senha em branco são omitidos do payload (`PATCH`) para não sobrescrever a senha existente.
5. **Componentes de Ação:**
   - Botões de ação compactos (`Button` com `size="icon"` e `variant="ghost"`) envolvidos por `<Tooltip>` do Shadcn UI e confirmação de exclusão via `<AlertDialog>`.

---

## 5. Padrões de Backend (`apps/api`)
- Siga estritamente as especificações da pasta `.spec/` (FastifyAdapter, Prisma, Redis, RFC 7807, envelopes padronizados).
- Ao criar um novo módulo no backend (`apps/api/src/modules/[novo-modulo]/`), crie a estrutura padrão: `controllers`, `dto`, `use-cases` e `repositories`.
- Nunca altere o banco diretamente via SQL; utilize sempre migrations do Prisma em `apps/api/prisma/schema/`.

---

## 6. Regras de Execução de Ambiente e Docker
- **Desenvolvimento:** `docker compose up -d` (Hot-reload, MySQL 8.0, Redis 7/8, phpMyAdmin em `http://localhost:8080`).
- **Produção:** `docker compose -f docker-compose.prod.yml up -d --build`.
- **Node:** Node.js 24/26 Alpine com pnpm (Corepack).
