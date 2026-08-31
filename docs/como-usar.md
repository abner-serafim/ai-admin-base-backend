# 📖 GUIA CANÔNICO DE GOVERNANÇA DE DOCUMENTAÇÃO (`docs/como-usar.md`)

Este manual estabelece as diretrizes obrigatórias de consulta, criação e automanutenção contínua de documentação técnica viva para desenvolvedores e agentes de IA autônomos que operam neste monorepo.

---

## 1. 🗺️ Regra de Leitura Inicial (Economia de Contexto)

Para evitar consumo desnecessário da janela de contexto e alucinações arquiteturais:
1. **NUNCA** faça varredura indiscriminada por toda a árvore de arquivos (`apps/**/src/**/*`).
2. Consulte primeiramente o arquivo [`docs/index.md`](file:///home/links/dev/admin/base/docs/index.md) para localizar o índice do domínio ou camada que deseja manipular.
3. Carregue para o contexto estritamente os arquivos da pasta `docs/` e da pasta `.spec/` relevantes para a tarefa solicitada.

---

## 2. 🔄 Regra de Ouro da Governança em Ciclo Fechado

Toda alteração de código deve ser refletida de forma atômica e síncrona na pasta `docs/`:

### A. Criação de Novos Módulos de Domínio (`apps/api/src/modules/[modulo]`)
1. Crie o arquivo `docs/modules/[modulo].md` seguindo o [Template Canônico](#3-template-canônico-de-documentação-de-módulo).
2. Adicione a rota, descrição e link correspondente no catálogo [`docs/modules/index.md`](file:///home/links/dev/admin/base/docs/modules/index.md).

### B. Manutenção / Evolução de Módulos Existentes
1. Antes de alterar controllers, use-cases ou DTOs, leia o documento correspondente em `docs/modules/[modulo].md`.
2. Ao concluir a implementação (novas rotas, alteração de regras de negócio, campos de formulário ou metadados de UI), atualize imediatamente o arquivo `docs/modules/[modulo].md`.

### C. Recursos Transversais e Infraestrutura (`apps/api/src/core/` ou `packages/`)
1. Ao criar ou modificar filtros globais, guards de autenticação, interceptors, engines ou integrações de banco/cache, atualize o documento correspondente em `docs/core/[recurso].md` e registre em `docs/core/index.md`.

---

## 3. 📋 Template Canônico de Documentação de Módulo

Todo arquivo em `docs/modules/[modulo].md` deve seguir obrigatoriamente a estrutura abaixo:

```markdown
# [Nome do Módulo]

## 1. Visão Geral
Descrição objetiva da responsabilidade de negócio do módulo e entidades associadas.

## 2. Endpoints e Rotas REST
| Método | Rota | Descrição | Permissão Requerida |
|---|---|---|---|
| GET | `/api/v1/admin/[recurso]` | Listagem paginada | `[RECURSO]_LISTAR` |
| GET | `/api/v1/admin/[recurso]/:id` | Detalhes do registro | `[RECURSO]_VISUALIZAR` |
| POST | `/api/v1/admin/[recurso]` | Criação de registro | `[RECURSO]_CRIAR` |
| PATCH | `/api/v1/admin/[recurso]/:id` | Atualização parcial | `[RECURSO]_EDITAR` |
| DELETE | `/api/v1/admin/[recurso]/:id` | Exclusão lógica/física | `[RECURSO]_EXCLUIR` |

## 3. Tabela de Metadados de UI (FieldMeta)
| Campo | Tipo | UI Component | Listable | Viewable | Creatable | Editable | Observações |
|---|---|---|:---:|:---:|:---:|:---:|---|
| `id` | number | number | Sim | Sim | Não | Não | Chave Primária |
| `nome` | string | text | Sim | Sim | Sim | Sim | Obrigatório |

## 4. Invariantes de Negócio e Segurança
- Regras de validação (Zod / DTOs).
- Relações NxN ou 1xN (cascata, integridade referencial).
- Políticas de retenção e exclusão (soft delete vs hard delete).
```
