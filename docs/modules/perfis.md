# Módulo de Perfis de Acesso (`perfis`)

## 1. Visão Geral
Responsável pela definição de grupos de autorização, permissões RBAC e atribuições a usuários do sistema.

## 2. Endpoints e Rotas REST
| Método | Rota | Descrição | Permissão Requerida |
|---|---|---|---|
| GET | `/api/v1/admin/perfis/schema` | Metadados da entidade Perfil | `PERFIL` |
| GET | `/api/v1/admin/perfis` | Listagem de todos os perfis | `PERFIL` |
| GET | `/api/v1/admin/perfis/:id` | Detalhes do perfil e permissões | `PERFIL` |
| POST | `/api/v1/admin/perfis` | Criação de novo perfil | `PERFIL` |
| PATCH | `/api/v1/admin/perfis/:id` | Atualização de perfil | `PERFIL` |
| DELETE | `/api/v1/admin/perfis/:id` | Exclusão lógica | `PERFIL` |

## 3. Tabela de Metadados de UI (FieldMeta)
| Campo | Tipo | UI Component | Listable | Viewable | Creatable | Editable | Observações |
|---|---|---|:---:|:---:|:---:|:---:|---|
| `id` | number | number | Sim | Sim | Não | Não | Chave primária |
| `nome` | string | text | Sim | Sim | Sim | Sim | Nome do perfil |
| `permissoes` | json | text | Não | Sim | Sim | Sim | JSON de permissões concedidas |
| `criadoEm` | date | date | Sim | Sim | Não | Não | Timestamp de criação |

## 4. Invariantes de Negócio e Segurança
- Os perfis são cacheados no frontend por 10 minutos via TanStack Query para popular seletores relacionais sem requisições concorrentes repetitivas.
