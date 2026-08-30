# 🤖 DIRETRIZES PARA AGENTES DE IA (AGENTS.md)

Este documento contém regras rígidas de execução para agentes de IA autônomos e assistentes de código (Cursor, Windsurf, Devin, Cline, Antigravity, etc.) operando neste repositório.

**⚠️ Você deve ler e seguir rigorosamente estas instruções ANTES de sugerir ou executar qualquer comando ou alteração de código.**

---

## 1. Topologia Monorepo & Workspaces

Este repositório é um **Monorepo** orquestrado por **pnpm workspaces** e **Turborepo**:
- `apps/api`: Backend (NestJS + Fastify + Prisma + Redis).
- `apps/web`: Frontend (Next.js App Router + Shadcn UI + BFF Proxy).
- `packages/contracts`: Single Source of Truth (`@shared/contracts` - Zod schemas, tipos e metadados).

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

## 2. Regra de Isolamento de Contexto (Otimização de Prompt)
Para evitar o consumo excessivo da janela de contexto e alucinações, siga o fluxo de localização via documentação:
- **NÃO** faça scan aleatório por toda a base de código do projeto (`apps/**/src/**/*`).
- Consulte primeiramente o arquivo `docs/index.md` para mapear onde residem as regras de negócio, os contratos e os módulos.
- Carregue para o seu contexto apenas os arquivos do módulo específico que você precisa alterar e as especificações centrais da pasta `.spec/` se houver dúvida de arquitetura.

---

## 3. Padrões Arquiteturais e de Código
- Siga 100% o que está definido nos arquivos da pasta `.spec/`. Nenhuma configuração estabelecida lá (como FastifyAdapter, Vitest, Pino, RFC 7807, Monorepo topology) pode ser substituída ou removida sem autorização explícita do usuário.
- Se for criar um novo módulo no backend, replique a estrutura exata exigida pelo projeto NestJS: `controllers`, `dto`, `use-cases` e `repositories`.

---

## 4. Regras de Execução de Comandos (Ambiente e Docker)
Este projeto é containerizado (Node.js 24/26 Alpine, MySQL 8.0 e Redis 7/8).

### A. Execução Preferencial (Docker Compose)
* **Desenvolvimento (padrão):**
  * Subir serviços: `docker compose up -d`
  * Rodar migrations: `docker compose exec api npx prisma migrate dev`
  * Rodar testes: `docker compose exec api npm run test`
* **Produção:**
  * Subir serviços em produção: `docker compose -f docker-compose.prod.yml up -d --build`

### B. Execução Alternativa (Ambiente Local)
- Utilize o `pnpm` (Corepack habilitado).
- Nunca instale pacotes globalmente sem permissão expressa.

---

## 5. Gestão de Banco de Dados e Prisma
- **Nunca altere o banco de dados diretamente via SQL.** 
- Todas as alterações de estrutura de tabelas devem ser feitas modificando os arquivos `.prisma` dentro da pasta `apps/api/prisma/schema/`.
- Após alterar o schema, gere a migration executando: `pnpm --filter @apps/api exec prisma migrate dev --name <nome-da-migracao>`.

---

## 6. Regra de Ouro para Documentação Viva (Automanutenção)

A pasta `docs/` deve refletir fielmente o estado atual do código:
1. **Módulo Existente (Manutenção/Melhoria):**
   - Antes de alterar um módulo, leia o arquivo correspondente em `docs/modules/[modulo].md`.
   - Se a sua alteração modificar rotas, regras de negócio, DTOs ou comportamentos, atualize o arquivo correspondente ao finalizar.
2. **Novo Módulo (Criação):**
   - Ao criar um novo módulo (`apps/api/src/modules/[novo-modulo]/`), crie o arquivo `docs/modules/[novo-modulo].md` e registre o link em `docs/modules/index.md`.
