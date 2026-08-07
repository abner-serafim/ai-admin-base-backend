# 🗺️ ÍNDICE PRINCIPAL DE DOCUMENTAÇÃO

Este é o mapa de navegação principal. Para economizar janela de contexto, consulte apenas o índice da área específica onde você vai trabalhar.

---

## 📁 ÍNDICES DA APLICAÇÃO

1. **Especificações do Kit Base (`/.spec/`):**
   - Regras de arquitetura, padrões do banco, contratos REST e prompts base. Consulte apenas se tiver dúvida de padrão geral.

2. **Infraestrutura e Recursos Transversais (`/docs/core/index.md`):**
   - Configurações do Prisma, Redis, Guards de Segurança, Middlewares, Filters e Storage de Uploads.

3. **Módulos de Negócio (`/docs/modules/index.md`):**
   - Lista e mapa de todos os módulos de domínio da aplicação (`auth`, `usuario`, `financeiro`, etc.).

---

## ⚡ COMANDOS RÁPIDOS DE DEV (DOCKER)
- **Migrations:** `docker-compose exec api npx prisma migrate dev`
- **Testes:** `docker-compose exec api npm run test`
- **Check de Tipos:** `docker-compose exec api npx tsc --noEmit`
