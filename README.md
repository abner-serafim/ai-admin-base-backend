# 🚀 AI Admin Base Backend

Backend Starter Kit opinativo e modular de altíssima produtividade construído com **NestJS**, **Fastify**, **Prisma ORM**, **Redis**, **Argon2id**, **Zod** e **Metadata-Driven Admin Engine**.

---

## 🛠️ Stack Tecnológica

| Componente | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Runtime** | Node.js 26 (Alpine 3.23) | Containerização de alta eficiência e tipagem estrita |
| **Framework Web** | NestJS + FastifyAdapter | Arquitetura sólida com o desempenho do Fastify |
| **ORM** | Prisma ORM (`prismaSchemaFolder`) | Suporte a múltiplos arquivos `.prisma` organizados |
| **Banco Relacional** | MySQL 9.7 (Engine InnoDB) | Persistência relacional com suporte a JSON e índices |
| **Cache & RBAC** | Redis 8.10 | Checagem de permissões e retenção de filtros em sub-milissegundos |
| **Engine Dinâmico** | Admin Engine + Zod | Criação de CRUDs automáticos a partir de metadados |
| **Segurança** | Argon2id + JWT Stateless | Criptografia OWASP e tokens de acesso/refresh |
| **Runner de Testes** | Vitest | Execução ultrarrápida de suítes de testes |

---

## ⚡ Como Subir e Executar o Projeto

### 1. Inicializar os Containers de Desenvolvimento
```bash
# Subir API, MySQL e Redis em segundo plano
docker compose up -d

# Visualizar logs em tempo real da API
docker compose logs -f api
```

### 2. Executar as Migrações do Banco de Dados
```bash
docker compose exec api npx prisma migrate dev
```

### 3. Popular o Banco com os Dados Iniciais (Seeding)
```bash
docker compose exec api npm run seed
```

> **🔑 Credenciais Criadas pelo Seeding:**
> - **Usuário Admin:** `admin` | **Senha:** `admin` | **E-mail:** `admin@admin.com`
> - **Perfil:** `Administrador` (ID: 1) com permissões completas para `USUARIO` e `PERFIL`.
> - **Redis:** Permissões carregadas automaticamente sob a chave `user:1:permissions`.

---

## 🔐 Autenticação & Auditoria de Sessões (`/api/v1/auth`)

O módulo de autenticação gerencia os tokens JWT e registra o histórico de conexões na tabela `usuario_sessoes`.

| Método | Endpoint | Descrição | Requer JWT |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Autentica login/senha (Argon2id), gera tokens e salva sessão com IP/User-Agent | Não |
| `POST` | `/api/v1/auth/refresh_token` | Renova o Access Token utilizando o Refresh Token ativo | Não |
| `POST` | `/api/v1/auth/logout` | Revoga a sessão atual em `usuario_sessoes` e limpa as permissões no Redis | **Sim** |

---

## 🧩 Metadata-Driven Admin Engine (`/api/v1/admin/:resource`)

O **Admin Engine** elimina a necessidade de escrever Controllers, Use Cases e DTOs repetitivos para tabelas de administração. Toda entidade cadastrada no `AdminRegistryService` tem seus endpoints de CRUD, validações Zod e gerenciamento de filtros por sessão disponibilizados automaticamente.

Todas as rotas do Admin Engine são **protegidas por padrão** e exigem:
1. Cabeçalho `Authorization: Bearer <accessToken>`
2. Permissão RBAC válida no Redis (`MODULO:ACAO`)

### APIs Disponíveis por Recursos Dinâmicos:

| Método | Rota | Descrição | Permissão RBAC Requerida |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/admin/:resource/schema` | Retorna o schema e metadados de colunas para o Frontend | `:resource:view` |
| `GET` | `/api/v1/admin/:resource?session=XYZ` | Listagem com suporte a retenção/merge de filtros salvos no Redis | `:resource:list` |
| `POST` | `/api/v1/admin/:resource/session` | Salva/atualiza filtros e ordenação via JSON body na sessão do Redis | `:resource:list` |
| `GET` | `/api/v1/admin/:resource/session?session=XYZ` | Obtém o JSON contendo os filtros salvos na sessão do Redis | `:resource:list` |
| `DELETE` | `/api/v1/admin/:resource/session?session=XYZ` | Remove a sessão de filtros do Redis, resetando a listagem | `:resource:list` |
| `GET` | `/api/v1/admin/:resource/:id` | Visualização de detalhes de um registro por ID | `:resource:view` |
| `POST` | `/api/v1/admin/:resource` | Criação com validação estrita dinâmica Zod | `:resource:create` |
| `PATCH` | `/api/v1/admin/:resource/:id` | Edição parcial com validação dinâmica Zod | `:resource:update` |
| `DELETE` | `/api/v1/admin/:resource/:id` | Exclusão (Soft Delete ou Hard Delete) | `:resource:delete` |

---

## 🔍 Gerenciamento de Filtros e Estado por Sessão (`session`)

O Admin Engine suporta retenção automática de filtros e ordenação por **sessão no Redis**, eliminando a necessidade de repetições gigantescas de query strings na URL.

### 🔑 Isolamento Estrito de Chaves no Redis
As sessões são armazenadas sob a chave duplamente escopada `admin:session:{resource}:{sessionId}` (com TTL de 24 horas). Isso garante que, mesmo se o frontend reutilizar o mesmo ID de sessão entre telas diferentes (ex: `usuarios` e `perfis`), os filtros de uma tabela **nunca** irão poluir a outra.

### 1. Retenção Automática de Filtros na Listagem (`GET /api/v1/admin/:resource?session=XYZ`)
- **Primeira Chamada (Definindo Filtros):**
  `GET /api/v1/admin/usuarios?session=minha-sessao-123&filter[inativo]=false&sortBy=nome`
  O backend filtra os dados e armazena o estado no Redis.
- **Chamadas Seguintes (Sem Repetir Parâmetros):**
  `GET /api/v1/admin/usuarios?session=minha-sessao-123`
  O backend recupera automaticamente os filtros salvos no Redis (`inativo=false`, `sortBy=nome`) e retorna os resultados filtrados.

### 2. Definindo Filtros Complexos via Corpo JSON (`POST /api/v1/admin/:resource/session`)
Para evitar estouro de tamanho de URL quando a tabela possui dezenas de filtros avançados:

`POST /api/v1/admin/usuarios/session`
```json
{
  "session": "minha-sessao-123",
  "page": 1,
  "limit": 10,
  "sortBy": "nome",
  "sortOrder": "asc",
  "search": "Admin",
  "filter": {
    "inativo": false
  }
}
```
Em seguida, o frontend pode simplesmente invocar `GET /api/v1/admin/usuarios?session=minha-sessao-123` para obter os dados filtrados.

### 3. Resetando a Sessão de Filtros (`DELETE /api/v1/admin/:resource/session?session=XYZ`)
`DELETE /api/v1/admin/usuarios/session?session=minha-sessao-123`
Remove a chave do Redis e restaura as consultas da tabela para o estado padrão sem filtros.

---

## 🛠️ Como Cadastrar uma Nova Tabela no Admin Engine

Para expor uma nova tabela no Admin Engine, basta criar um arquivo de metadados e registrá-lo:

```typescript
// src/modules/produtos/produto.metadata.ts
import { AdminEntityDefinition } from '@core/admin/interfaces/admin-entity.interface';

export const ProdutoAdminMetadata: AdminEntityDefinition = {
  resource: 'produtos',
  modelName: 'produto',
  title: 'Gestão de Produtos',
  permissionPrefix: 'PRODUTO',
  deleteMode: 'soft',
  fields: [
    { name: 'id', label: 'Código', type: 'number', primaryKey: true, readOnly: true, sortable: true },
    { name: 'nome', label: 'Nome do Produto', type: 'string', required: true, sortable: true, searchable: true, filterable: true },
    { name: 'preco', label: 'Preço (R$)', type: 'number', required: true, sortable: true, filterable: true },
  ],
};
```

Em seguida, registre no `AdminModule`:
```typescript
this.registry.register(ProdutoAdminMetadata);
```
Pronto! Todos os endpoints de CRUD, validações Zod e filtros por sessão passarão a funcionar em `/api/v1/admin/produtos`.

---

## 🧪 Suíte de Testes e Validação de Código

```bash
# Executar testes unitários com Vitest
docker compose exec api npm run test

# Executar verificação estrita de tipos do TypeScript
docker compose exec api npx tsc --noEmit

# Executar linting e formatação
docker compose exec api npm run lint
```
