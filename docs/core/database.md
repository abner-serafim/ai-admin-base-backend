# 🗄️ RECURSO CORE: BANCO DE DADOS (PRISMA)

## Localização no Código: `src/core/database/`

### Descrição
Gerencia a conexão com o MySQL através do Prisma Client, configurado para ler múltiplos esquemas situados em `prisma/schemas/*.prisma`.

### Principais Funcionalidades
- **PrismaService:** Injeta a instância do PrismaClient no container de dependências do NestJS.
- **Soft Delete Middleware/Extension:** Injeta automaticamente a checagem `{ deletadoEm: null }` em buscas padrão.
- **Suporte a Replicas:** Suporta duas URLs de conexão (`DATABASE_URL_WRITE` e `DATABASE_URL_READ`).
