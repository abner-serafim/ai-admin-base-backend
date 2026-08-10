# 06 - ESPECIFICAÇÃO TÉCNICA: METADATA-DRIVEN ADMIN ENGINE

## 1. Visão Geral e Objetivo
 O **Metadata-Driven Admin Engine** é um módulo genérico e automatizado para o NestJS que elimina a necessidade de construir Controllers, Use Cases e DTOs repetitivos para entidades de administração.

A partir de uma única **Definição de Metadados de Entidade** (classe de metadados ou JSON/TS schema), o Engine provê automaticamente:
1. **Listagem Paginada:** Com filtros por coluna (`filter[campo]=valor`), ordenação dinâmica (`sortBy`, `sortOrder`) e busca textual global (`search`).
2. **Criação de Registros:** Com validação estrita de entrada via **Zod Schemas** dinâmicos gerados a partir dos metadados.
3. **Edição Parcial (Update):** Com validação Zod dinâmica para atualização de campos.
4. **Visualização de Detalhes:** Leitura por ID com formatação de saída controlada via Zod.
5. **Exclusão de Registros:** Suporte a **Soft Delete** (definindo `deletadoEm` e `inativo`) ou **Hard Delete** configurável por entidade.
6. **Schema Metadata Discovery:** Endpoint HTTP que expõe a estrutura de colunas, validações e permissões para renderização automática de data-grids e formulários no Frontend.

---

## 2. Arquitetura do Admin Engine

### A. Componentes Core

```text
src/core/admin/ (ou src/modules/admin/)
 ├── decorators/
 │   └── admin-entity.decorator.ts    # Decorator para registrar metadados na classe da entidade
 ├── registry/
 │   └── admin-registry.service.ts    # Registro central de todas as entidades administrativas
 ├── schemas/
 │   └── zod-schema-builder.ts        # Transforma metadados de colunas em ZodSchemas (Create/Update/Output)
 ├── repositories/
 │   └── generic-admin.repository.ts # Repositório Prisma genérico com suporte a ordenação, filtro e soft delete
 ├── use-cases/
 │   ├── admin-list.use-case.ts       # Regra de busca paginada e filtrada
 │   ├── admin-find-one.use-case.ts   # Regra de busca por ID
 │   ├── admin-create.use-case.ts     # Regra de criação com validação Zod
 │   ├── admin-update.use-case.ts     # Regra de edição parcial com Zod
 │   └── admin-delete.use-case.ts     # Regra de exclusão (soft/hard)
 ├── controllers/
 │   └── admin-generic.controller.ts  # Controller HTTP exposto em /api/v1/admin/:resource
 └── dto/
     └── query-params.dto.ts          # DTO de query params (page, limit, sortBy, sortOrder, search, filter)
```

---

## 3. Definição do Schema de Metadados (Metadata Spec)

Cada tabela/entidade exposta no Admin Engine é declarada implementando a interface `AdminEntityDefinition`:

```typescript
export type AdminFieldType = 
  | 'string' 
  | 'number' 
  | 'boolean' 
  | 'date' 
  | 'enum' 
  | 'select' 
  | 'json' 
  | 'upload';

export type FilterOperator = 'equals' | 'contains' | 'in' | 'gte' | 'lte' | 'startsWith' | 'endsWith';

export interface AdminFieldMetadata {
  name: string;                   # Nome do atributo no Prisma (ex: "nome", "preco")
  label: string;                  # Rótulo legível para exibição no Frontend (ex: "Nome Completo")
  type: AdminFieldType;           # Tipo de dado do campo
  primaryKey?: boolean;           # Indica se é a chave primária (default: false)
  required?: boolean;             # Campo obrigatório na criação (default: true)
  sortable?: boolean;             # Permite ordenação nesta coluna (default: true)
  filterable?: boolean;           # Permite filtro nesta coluna (default: true)
  filterOperator?: FilterOperator;# Operador padrão de filtro (default: 'contains' para string, 'equals' para outros)
  searchable?: boolean;           # Incluído na busca global por texto (default: false)
  hiddenInList?: boolean;         # Oculto na listagem tabular
  hiddenInForm?: boolean;         # Oculto nos formulários de criação/edição
  readOnly?: boolean;             # Não editável (ex: criadoEm, id)
  enumOptions?: { label: string; value: string | number }[]; # Opções para enums/selects
  zodValidation?: z.ZodTypeAny;   # Validador Zod customizado adicional (ex: z.string().email())
}

export interface AdminEntityDefinition {
  resource: string;               # Slug do recurso na URL (ex: "produtos", "usuarios")
  modelName: string;              # Nome do modelo Prisma (ex: "produto", "usuario")
  title: string;                  # Título amigável da entidade (ex: "Produtos do Sistema")
  permissionPrefix: string;       # Prefixo de permissão RBAC no Redis (ex: "PRODUTOS")
  deleteMode: 'soft' | 'hard';    # Modo de exclusão (default: 'soft')
  fields: AdminFieldMetadata[];   # Lista de colunas/campos da tabela
}
```

---

## 4. Geração Dinâmica de Validação com Zod (Zod Engine)

O `ZodSchemaBuilder` converte automaticamente a lista de `AdminFieldMetadata` em Schemas Zod de tempo de execução:

### A. Schema de Criação (Create Schema)
Construído iterando pelos campos editáveis (`hiddenInForm !== true` e `readOnly !== true`):
- Se `zodValidation` foi definido no metadado, ele é utilizado diretamente.
- Caso contrário, mapeia o `type` para Zod primitivos:
  - `string` -> `z.string()` (adiciona `.email()` se for e-mail, `.min(1)` se `required`).
  - `number` -> `z.number()`.
  - `boolean` -> `z.boolean()`.
  - `date` -> `z.coerce.date()`.
  - `enum` -> `z.enum([...])`.
- Se `required === false`, adiciona `.optional().nullable()`.

### B. Schema de Atualização (Update Schema)
- Gerado invocando `createSchema.partial()`.
- Permite atualização de qualquer subconjunto dos campos válidos.

### C. Validação na Requisição
Antes de executar o repositório Prisma, o UseCase executa:
```typescript
const result = schema.safeParse(body);
if (!result.success) {
  throw new ZodValidationError(result.error); // Capturado pelo Exception Filter RFC 7807
}
```

---

## 5. Endpoints REST do Engine (/api/v1/admin/:resource)

Todos os endpoints operam dinamicamente com base no parâmetro `:resource` informado na URL.

| Método HTTP | Rota | Descrição | Permissão RBAC Requerida |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/admin/:resource/schema` | Retorna metadados da tabela para o Frontend | `:resource:view` ou `:resource:list` |
| **GET** | `/api/v1/admin/:resource` | Listagem com paginação, ordenação e filtros | `:resource:list` |
| **GET** | `/api/v1/admin/:resource/:id` | Visualização por ID | `:resource:view` |
| **POST** | `/api/v1/admin/:resource` | Criação de registro com validação Zod | `:resource:create` |
| **PATCH** | `/api/v1/admin/:resource/:id` | Edição parcial com validação Zod | `:resource:update` |
| **DELETE** | `/api/v1/admin/:resource/:id` | Exclusão (Soft Delete ou Hard Delete) | `:resource:delete` |

---

## 6. Especificação das Operações REST

### A. Listagem com Ordenação e Filtro por Coluna (GET `/api/v1/admin/:resource`)

**Query Parameters Suportados:**
- `page`: Número da página (padrão: `1`).
- `limit`: Quantidade de itens por página (padrão: `10`, máximo: `100`).
- `sortBy`: Nome da coluna para ordenação (ex: `nome`, `preco`, `criadoEm`). Deve ter `sortable: true`.
- `sortOrder`: Direção da ordenação (`asc` ou `desc`, padrão: `desc`).
- `search`: Busca genérica textual nos campos marcados com `searchable: true`.
- `filter[campo]`: Filtro dinâmico na coluna especificada (ex: `filter[categoriaId]=2`, `filter[status]=ATIVO`).

**Exemplo de Resposta de Listagem (Envelope Padrão):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Listagem de produtos realizada com sucesso",
  "data": [
    {
      "id": 10,
      "nome": "Notebook Gamer",
      "preco": 4500.00,
      "inativo": false,
      "criadoEm": "2026-08-10T10:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5,
    "sortBy": "criadoEm",
    "sortOrder": "desc",
    "timestamp": "2026-08-10T10:05:00.000Z"
  }
}
```

---

### B. Criação de Registro (POST `/api/v1/admin/:resource`)

**Payload de Entrada (JSON):** Enviado pelo cliente.
**Validação:** Executada pelo Zod Schema dinâmico da entidade.

**Resposta de Sucesso (201 Created):**
```json
{
  "success": true,
  "statusCode": 201,
  "message": "Registro criado com sucesso",
  "data": {
    "id": 11,
    "nome": "Teclado Mecânico",
    "preco": 350.00,
    "inativo": false,
    "criadoEm": "2026-08-10T10:10:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:10:00.000Z"
  }
}
```

---

### C. Edição de Registro (PATCH `/api/v1/admin/:resource/:id`)

**Payload de Entrada (JSON):** Subconjunto parcial dos campos editáveis.
**Validação:** Executada via `ZodSchema.partial()`.

**Resposta de Sucesso (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Registro atualizado com sucesso",
  "data": {
    "id": 11,
    "nome": "Teclado Mecânico RGB",
    "preco": 380.00,
    "editadoEm": "2026-08-10T10:15:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:15:00.000Z"
  }
}
```

---

### D. Visualização de Registro por ID (GET `/api/v1/admin/:resource/:id`)

**Resposta de Sucesso (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Detalhes do registro obtidos com sucesso",
  "data": {
    "id": 11,
    "nome": "Teclado Mecânico RGB",
    "preco": 380.00,
    "inativo": false,
    "criadoEm": "2026-08-10T10:10:00.000Z",
    "editadoEm": "2026-08-10T10:15:00.000Z"
  },
  "meta": {
    "timestamp": "2026-08-10T10:16:00.000Z"
  }
}
```

---

### E. Exclusão de Registro (DELETE `/api/v1/admin/:resource/:id`)

**Comportamento:**
- Se `deleteMode === 'soft'`: Atualiza o registro no Prisma com `deletadoEm = new Date()`, `inativo = true`, e `deletadoPor = userId`.
- Se `deleteMode === 'hard'`: Executa `prisma[modelName].delete({ where: { id } })`.

**Resposta de Sucesso (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Registro excluído com sucesso",
  "data": {
    "id": 11,
    "deleted": true,
    "mode": "soft"
  },
  "meta": {
    "timestamp": "2026-08-10T10:20:00.000Z"
  }
}
```

---

### F. Metadata Discovery Endpoint (GET `/api/v1/admin/:resource/schema`)

Permite ao frontend consumir a especificação de colunas e formulários em tempo de execução:

**Resposta de Sucesso (200 OK):**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Metadados da entidade obtidos com sucesso",
  "data": {
    "resource": "produtos",
    "title": "Produtos do Sistema",
    "deleteMode": "soft",
    "fields": [
      {
        "name": "id",
        "label": "Código",
        "type": "number",
        "primaryKey": true,
        "readOnly": true,
        "sortable": true,
        "filterable": true
      },
      {
        "name": "nome",
        "label": "Nome do Produto",
        "type": "string",
        "required": true,
        "sortable": true,
        "filterable": true,
        "searchable": true
      },
      {
        "name": "preco",
        "label": "Preço (R$)",
        "type": "number",
        "required": true,
        "sortable": true,
        "filterable": true
      }
    ]
  },
  "meta": {
    "timestamp": "2026-08-10T10:25:00.000Z"
  }
}
```

---

## 7. Integração com RBAC e Resposta de Erros RFC 7807

1. **Guarda de Permissão Dinâmica:**
   - O `AdminGenericController` extrai o `permissionPrefix` do metadado da entidade e consulta o Redis utilizando o `RbacGuard`:
   - Exemplo para recurso `produtos` com prefixo `PRODUTOS`:
     - Listagem: `PRODUTOS:list`
     - Detalhes: `PRODUTOS:view`
     - Criação: `PRODUTOS:create`
     - Edição: `PRODUTOS:update`
     - Exclusão: `PRODUTOS:delete`

2. **Erros de Validação Zod (400 Bad Request - RFC 7807):**
   Quando a validação de entrada falha, o Zod gera a estrutura padronizada de erro:
   ```json
   {
     "success": false,
     "statusCode": 400,
     "error": "Bad Request",
     "message": "Dados de entrada inválidos para a entidade 'produtos'",
     "details": [
       {
         "field": "preco",
         "issue": "Expected number, received string"
       }
     ],
     "path": "/api/v1/admin/produtos",
     "timestamp": "2026-08-10T10:30:00.000Z"
   }
   ```

---

## 8. Exemplo de Registro de Nova Tabela no Admin Engine

Para disponibilizar uma nova tabela (ex: `Categorias`) no Admin, o desenvolvedor precisa **apenas** registrar o metadado no arquivo de configuração do módulo:

```typescript
// src/modules/categorias/categoria.admin-metadata.ts
import { AdminEntityDefinition } from '@/core/admin/interfaces/admin-entity.interface';

export const CategoriaAdminMetadata: AdminEntityDefinition = {
  resource: 'categorias',
  modelName: 'categoria',
  title: 'Gestão de Categorias',
  permissionPrefix: 'CATEGORIAS',
  deleteMode: 'soft',
  fields: [
    { name: 'id', label: 'ID', type: 'number', primaryKey: true, readOnly: true, sortable: true },
    { name: 'nome', label: 'Nome da Categoria', type: 'string', required: true, sortable: true, searchable: true, filterable: true },
    { name: 'descricao', label: 'Descrição', type: 'string', required: false, hiddenInList: true },
    { name: 'ativo', label: 'Status Ativo', type: 'boolean', required: true, filterable: true }
  ]
};
```

Com apenas o arquivo de metadado registrado no `AdminRegistryService`, todas as APIs de **Listagem com Filtro/Ordenação, Criação, Edição, Visualização, Exclusão e Schema Discovery** passam a funcionar imediatamente em `/api/v1/admin/categorias`.