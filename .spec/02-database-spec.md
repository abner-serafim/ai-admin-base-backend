# 02 - ESPECIFICAÇÃO DE BANCO DE DADOS E PERSISTÊNCIA (MYSQL & PRISMA)

## 1. Visão Geral e Motor
- **Banco de Dados Principal:** MySQL 8.x / 9.x (Engine: `InnoDB`, Collation: `utf8mb4_unicode_ci`).
- **ORM:** Prisma ORM com a funcionalidade `prismaSchemaFolder` habilitada para suporte nativo a múltiplos arquivos de schema.
- **Estratégia de Conexão:** Uso obrigatório de **Connection Pooling** na camada de driver e suporte nativo a **Read/Write Replicas** via variáveis de ambiente (`DATABASE_URL_WRITE` e `DATABASE_URL_READ`).

---

## 2. Estrutura e Organização de Schemas no Prisma

Para evitar arquivos monolíticos com centenas de tabelas, todos os esquemas de entidades devem ser divididos na pasta `prisma/schemas/` por módulo/contexto de negócio.

### Estrutura de Pastas:
```text
prisma/
 ├── schema.prisma             # Configuração global (datasource, generator, previewFeatures)
 └── schemas/                  # Módulos do sistema
      ├── usuarios.prisma      # Entidades de Usuários, Perfis e Permissões
      └── [modulo].prisma      # Novos modelos de domínio

```

### Configuração do Arquivo Principal (`prisma/schema.prisma`)

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL_WRITE")
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["prismaSchemaFolder"]
}

```

---

## 3. Convenções de Nomenclatura e Identificadores

1. **Tabelas e Colunas:**
* Tabelas no banco de dados devem usar nomes no **plural, em minúsculo e `snake_case**` (mapeadas obrigatoriamente via `@map("nome_da_tabela")`).
* Colunas no banco devem usar `snake_case` (mapeadas via `@map("nome_da_coluna")`), enquanto os atributos no código TypeScript usam `camelCase`.


2. **Identificadores Únicos (Primary Keys):**
* **Padrão Padrão:** `INT AUTO_INCREMENT` para alta performance de escrita/indexação.
* **Suporte a UUID v4 / ULID:** Caso a entidade seja exposta publicamente ou exija distribuição, deve-se trocar o tipo da coluna para `String @db.VarChar(36)` ou `String @db.VarChar(26)` inicializado via aplicação/UUID.



---

## 4. Padrão Obrigatório de Auditoria e Controle de Estado

Toda tabela principal de entidade deve implementar os campos transversais de rastreabilidade, respeitando a distinção entre **Inativação Temporária** e **Soft Delete (Ocultação Lógica)**.

### Campos de Auditoria e Estado:

* **`inativo` (Boolean / TINYINT):** Define bloqueio temporário de acesso ou operação (`false` = Ativo, `true` = Inativo). Registros inativos **continuam visíveis** em listagens administrativas.
* **`deletadoEm` (DateTime nullable):** Define o Soft Delete (`NULL` = Registro Ativo, `Data/Hora` = Registro Deletado). Registros com `deletadoEm` preenchido **devem ser ignorados em todas as consultas padrão** da aplicação.
* **Campos de Rastreio:**
* `criadoPor` (Int nullable) / `criadoEm` (DateTime default `now()`)
* `editadoPor` (Int nullable) / `editadoEm` (DateTime `@updatedAt` nullable)
* `deletadoPor` (Int nullable) / `deletadoEm` (DateTime nullable)



---

## 5. Exemplo de Schema Modelo (`prisma/schemas/usuarios.prisma`)

```prisma
model Usuario {
  id          Int             @id @default(autoincrement())
  nome        String          @db.VarChar(150)
  email       String          @unique @db.VarChar(150)
  login       String          @unique @db.VarChar(50)
  senha       String          @db.VarChar(255)
  
  // Controle de Estado
  inativo     Boolean         @default(false)
  
  // Auditoria e Rastreabilidade
  criadoPor   Int?            @map("criado_por")
  criadoEm    DateTime        @default(now()) @map("criado_em")
  editadoPor  Int?            @map("editado_por")
  editadoEm   DateTime?       @updatedAt @map("editado_em")
  deletadoPor Int?            @map("deletado_por")
  deletadoEm  DateTime?       @map("deletado_em")

  // Relacionamentos
  perfis      UsuarioPerfil[]

  @@map("usuarios")
  @@index([login])
  @@index([deletadoEm])
}

model Perfil {
  id          Int             @id @default(autoincrement())
  nome        String          @db.VarChar(50)
  perfilPaiId Int?            @map("perfil_pai_id")
  
  // Permissões em JSON (Ex: {"FINANCEIRO": ["add", "edit"], "USUARIOS": ["list"]})
  permissoes  Json
  
  criadoPor   Int?            @map("criado_por")
  criadoEm    DateTime        @default(now()) @map("criado_em")
  editadoPor  Int?            @map("editado_por")
  editadoEm   DateTime?       @updatedAt @map("editado_em")
  deletadoPor Int?            @map("deletado_por")
  deletadoEm  DateTime?       @map("deletado_em")

  usuarios    UsuarioPerfil[]

  @@map("perfis")
  @@index([deletadoEm])
}

model UsuarioPerfil {
  usuarioId Int     @map("usuario_id")
  perfilId  Int     @map("perfil_id")
  
  usuario   Usuario @relation(fields: [usuarioId], references: [id], onDelete: Cascade)
  perfil    Perfil  @relation(fields: [perfilId], references: [id], onDelete: Cascade)

  @@id([usuarioId, perfilId])
  @@map("usuario_perfil")
}

```

---

## 6. Diretrizes de Performance e Indexação

1. **Filtro Global de Soft Delete:**
* Todos os repositórios Prisma devem injetar a cláusula `where: { deletadoEm: null }` por padrão em buscas e listagens, a menos que uma busca explícita por deletados seja solicitada.


2. **Índices Obrigatórios:**
* Toda tabela com suporte a Soft Delete deve possuir um índice no campo `deletadoEm` (`@@index([deletadoEm])`).
* Colunas utilizadas em cláusulas `WHERE`, `JOIN` ou ordenações frequentes devem possuir índices dedicados.


3. **Database Migrations:**
* Nenhuma alteração estrutural no banco de dados deve ser feita manualmente em nenhum ambiente.
* Todo o histórico de alterações deve ser versionado via Prisma Migrations (`npx prisma migrate dev`).
