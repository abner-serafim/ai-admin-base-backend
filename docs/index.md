# 🗺️ ÍNDICE PRINCIPAL DE DOCUMENTAÇÃO

Este é o mapa de navegação principal da arquitetura **Monorepo**. Para economizar janela de contexto, consulte sempre este índice e o manual de governança antes de iniciar qualquer trabalho.

---

## 📖 MANUAL DE GOVERNANÇA
- **[Guia Canônico de Governança e Automanutenção (`docs/como-usar.md`)](file:///home/links/dev/admin/base/docs/como-usar.md):** Diretrizes obrigatórias de consulta de contexto, ciclo fechado de documentação e templates canônicos de módulos.

---

## 📁 ÍNDICES DA APLICAÇÃO

1. **Especificações do Kit Base (`/.spec/`):**
   - Regras de arquitetura, padrões do banco, topologia monorepo (`07-monorepo.md`), roteamento dinâmico (`09-metadata-ui-engine-v2.md`) e políticas de senha (`10-password-ux-and-docs-governance.md`).

2. **Infraestrutura e Recursos Transversais (`/docs/core/index.md`):**
   - Configurações do Prisma, Redis, Guards de Segurança, Middlewares, Filters e Engine Administrativo.

3. **Pacote de Contratos Compartilhados (`packages/contracts`):**
   - Single Source of Truth para Zod schemas, tipos e metadados (`@shared/contracts`).

4. **Módulos de Negócio (`/docs/modules/index.md`):**
   - Catálogo e especificações vivas de todos os módulos de domínio da API (`usuarios`, `perfis`, `auth`, `health`).

---

## ⚡ COMANDOS RÁPIDOS DO MONOREPO
- **Instalação:** `pnpm install`
- **Build de Contratos:** `pnpm --filter @shared/contracts build`
- **Build Completo (Turborepo):** `pnpm build`
- **Testes da API:** `pnpm --filter @apps/api test`
- **Docker Compose:** `docker compose up -d`
