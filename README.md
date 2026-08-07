# Kit de Especificações Arquiteturais para IA (.spec)

Este repositório contém a documentação técnica oficial e os contratos de arquitetura para a criação e manutenção de projetos backend na fábrica de software.

A estrutura foi projetada para o desenvolvimento orientado a especificações (**Spec-Driven Development**), permitindo que assistentes de código e LLMs (Cursor, Windsurf, Claude, Copilot) construam e estendam a aplicação sem desviar dos padrões arquiteturais.

---

## 📁 Estrutura de Arquivos da Pasta `.spec/`

| Arquivo | Descrição / Finalidade |
| :--- | :--- |
| **`01-architecture-spec.md`** | Especificação da stack (NestJS + Fastify), estrutura DDD/Clean, segurança, Vitest, logs (Pino) e escala em Go. |
| **`02-database-spec.md`** | Múltiplos arquivos do Prisma (`prismaSchemaFolder`), convenções do MySQL, soft delete e campos de auditoria. |
| **`03-api-contracts.md`** | Envelopes de resposta HTTP, padrão de erros (RFC 7807), RBAC com Redis e módulo de Uploads (Strategy). |
| **`04-prompts-bootstrap.md`** | Prompt Mestre para colar na IA e solicitar a construção do projeto do zero. |
| **`05-validation-checklist.md`** | Checklist de verificação rápida pós-geração do projeto para auditoria de qualidade. |

---

## 🚀 Como Utilizar ao Iniciar um Novo Projeto

1. **Copie a pasta `.spec/`** para a raiz do novo repositório limpo do projeto.
2. Abra seu assistente de IA (Cursor, Windsurf, Claude ou ChatGPT).
3. Abra o arquivo **`04-prompts-bootstrap.md`**, copie todo o conteúdo da **Seção 2** e cole no chat da IA.
4. Garanta que a IA tenha acesso de leitura aos arquivos da pasta `.spec/` para que ela consuma as regras de arquitetura.
5. Após a geração da estrutura inicial do projeto pela IA, abra o arquivo **`05-validation-checklist.md`** e valide se todos os requisitos de qualidade foram atendidos.

---

## 🛠️ Manutenção da Arquitetura
Caso a fábrica de software decida atualizar uma ferramenta ou padrão (ex: trocar a biblioteca de uploads ou alterar a estratégia de logs), **atualize primeiramente o arquivo correspondente na pasta `.spec/`**. Toda alteração no código gerado por IA deve ser precedida pela atualização da sua especificação.
