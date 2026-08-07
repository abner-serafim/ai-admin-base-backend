# ⚙️ ÍNDICE DE RECURSOS TRANSVERSAIS (CORE)

Esta pasta documenta os componentes de infraestrutura reutilizáveis da aplicação (`src/core/`). Consulte o documento específico para entender o funcionamento técnico antes de alterar o Core.

---

## 📁 DOCUMENTAÇÃO DOS RECURSOS DO CORE

- **Banco de Dados (Prisma):** `docs/core/database.md` (Instância estendida do PrismaClient, conexões e extensão de filtros).
- **Segurança & RBAC (Redis):** `docs/core/security.md` (Funcionamento do RbacGuard, verificação SISMEMBER no Redis e hashing Argon2id).
- **Uploads & Armazenamento:** `docs/core/storage.md` (Funcionamento do Strategy Pattern para Local Storage e GCP Storage).

*(Instrução para IA: Ao adicionar um novo recurso transversal em `src/core/`, crie o documento correspondente aqui nesta pasta e registre o link acima).*
