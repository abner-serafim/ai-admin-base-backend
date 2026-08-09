# Data Model: Estrutura Base Backend NestJS

**Feature**: Estrutura Base Backend NestJS
**Spec**: [spec.md](file:///home/links/dev/admin/base/specs/001-estrutura-base-backend/spec.md)
**Database Spec Reference**: [.spec/02-database-spec.md](file:///home/links/dev/admin/base/.spec/02-database-spec.md)

## Schemas Prisma e Modelos Base

### 1. Configuração Global (`prisma/schema.prisma`)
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

### 2. Schema Modelo de Usuários e Perfis (`prisma/schemas/usuarios.prisma`)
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
  
  // Permissões em JSON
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

## Entidades e Estruturas em Memória (Redis & App)

### Chaves de Permissão no Redis (`SET`)
- **Key Pattern**: `user:{userId}:permissions`
- **Type**: `SET`
- **Value Format**: `"MODULO:ACAO"` (ex: `"USUARIOS:list"`, `"FINANCEIRO:add"`)

### Entidade `HealthStatus`
- **`status`**: `'ok' | 'error'`
- **`info`**: Objeto com o status de conectividade do `database` (MySQL) e `redis`.
- **`timestamp`**: ISO 8601 string.
