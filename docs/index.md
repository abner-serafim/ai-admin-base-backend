# 🗺️ ÍNDICE PRINCIPAL DE DOCUMENTAÇÃO

Este é o mapa de navegação principal da arquitetura **Monorepo**. Para economizar janela de contexto, consulte apenas o índice da área específica onde você vai trabalhar.

---

## 📁 ÍNDICES DA APLICAÇÃO

1. **Especificações do Kit Base (`/.spec/`):**
   - Regras de arquitetura, padrões do banco, topologia monorepo (`07-monorepo.md`) e contratos REST.

2. **Infraestrutura e Recursos Transversais (`/docs/core/index.md`):**
   - Configurações do Prisma, Redis, Guards de Segurança, Middlewares, Filters e Engine Administrativo.

3. **Pacote de Contratos Compartilhados (`packages/contracts`):**
   - Single Source of Truth para Zod schemas, tipos e metadados (`@shared/contracts`).

4. **Módulos de Negócio (`/docs/modules/index.md`):**
   - Lista e mapa de todos os módulos de domínio da API (`auth`, `usuarios`, `perfis`, `categorias`, etc.).

---

## ⚡ COMANDOS RÁPIDOS DO MONOREPO
- **Instalação:** `pnpm install`
- **Build de Contratos:** `pnpm --filter @shared/contracts build`
- **Build Completo (Turborepo):** `pnpm build`
- **Testes da API:** `pnpm --filter @apps/api test`
- **Docker Compose:** `docker compose up -d`
