# Módulo de Usuários (`usuarios`)

## 1. Visão Geral
Responsável pelo gerenciamento de contas de operadores administrativos, credenciais seguras de acesso, validação de complexidade de senhas e atribuição relacional NxN de perfis de acesso.

## 2. Endpoints e Rotas REST
| Método | Rota | Descrição | Permissão Requerida |
|---|---|---|---|
| GET | `/api/v1/admin/usuarios/schema` | Metadados completos da entidade | `USUARIO` (Autenticado) |
| GET | `/api/v1/admin/usuarios` | Listagem paginada de usuários | `USUARIO` |
| GET | `/api/v1/admin/usuarios/:id` | Detalhes de um usuário e perfis vinculados | `USUARIO` |
| POST | `/api/v1/admin/usuarios` | Criação de novo usuário | `USUARIO` |
| PATCH | `/api/v1/admin/usuarios/:id` | Atualização parcial de usuário | `USUARIO` |
| DELETE | `/api/v1/admin/usuarios/:id` | Exclusão lógica (Soft Delete) | `USUARIO` |

## 3. Tabela de Metadados de UI (FieldMeta)
| Campo | Tipo | UI Component | Listable | Viewable | Creatable | Editable | Observações |
|---|---|---|:---:|:---:|:---:|:---:|---|
| `id` | number | number | Sim | Sim | Não | Não | Chave primária autoincrement |
| `nome` | string | text | Sim | Sim | Sim | Sim | Nome completo do usuário |
| `email` | string | text | Sim | Sim | Sim | Sim | Formato de e-mail válido |
| `login` | string | text | Sim | Sim | Sim | Sim | Login único para autenticação |
| `senha` | string | password | Não | Não | Sim | Sim | Validação de 5 critérios + Anti-autofill |
| `inativo` | boolean | inativo-checkbox | Sim | Sim | Não | Sim | Nasce ativo (`false`); editável |
| `perfis` | array | relation-n-n | Sim | Sim | Sim | Sim | Relação NxN apontando para `/admin/perfis` |
| `criadoEm` | date | date | Sim | Sim | Não | Não | Timestamp de criação |

## 4. Invariantes de Negócio e Segurança
1. **Política de Senha:**
   - Mínimo 8 caracteres, ao menos 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial (`@$!%*?&#`).
   - `Create`: Senha e confirmação obrigatórias.
   - `Edit`: Senha opcional; se vazia, é omitida do payload e preserva o hash anterior.
2. **Anti-Autofill:** Inputs de senha possuem `autoComplete="new-password"`.
3. **Soft Delete:** A deleção preenche `deletadoEm` e oculta o registro das consultas padrão.
