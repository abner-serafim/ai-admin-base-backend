# 🚀 Kit de Especificações Arquiteturais & Spec-Driven Development (SDD)

Este repositório é o template/modelo oficial da fábrica de software. Ele combina as **Diretrizes de Arquitetura (.spec)** com o fluxo de **Spec-Driven Development (spec-kit)** para permitir que assistentes de IA (Cursor, Windsurf, Claude) construam e evoluam sistemas de forma autônoma, incremental e sem truncamento de código.

---

## 📁 Estrutura do Kit de Especificações (`.spec/`)

Todas as regras técnicas imutáveis da fábrica estão consolidadas na pasta `.spec/`:

| Arquivo | Descrição / Finalidade |
| :--- | :--- |
| **`01-architecture-spec.md`** | Stack (NestJS + Fastify), Clean Arch, Vitest, Pino Logger, Offloading em Go. |
| **`02-database-spec.md`** | Convenções MySQL, Prisma com Múltiplos Schemas (`prismaSchemaFolder`), Soft Delete e Auditoria. |
| **`03-api-contracts.md`** | Envelopes de resposta REST, Padronização de Erros (RFC 7807), RBAC com Redis e Uploads. |
| **`04-prompts-bootstrap.md`** | Prompt Mestre para direcionamento da IA em fases de construção. |
| **`05-validation-checklist.md`** | Checklist de auditoria rápida de qualidade pós-geração. |

---

## 🗺️ Documentação Viva e NAVEGAÇÃO DE CONTEXTO (`docs/`)

Para otimizar o uso da janela de tokens da IA e evitar varreduras desnecessárias por todo o código-fonte, utilize a estrutura indexada em `docs/`:

- `docs/index.md`: Ponto de entrada do contexto principal.
- `docs/core/index.md`: Mapa dos recursos de infraestrutura (`Prisma`, `Redis`, `Storage`, `Guards`).
- `docs/modules/index.md`: Mapa dos módulos de domínio da aplicação (`auth`, `usuario`, etc.).

---

## 🛠️ Passo a Passo: Como Iniciar um Novo Projeto com `spec-kit`

Para evitar que a IA trave, perca o contexto ou deixe código incompleto (`// TODO`), o desenvolvimento é fatiado no ciclo **Specify → Plan → Tasks → Implement**.

### 1. Pré-requisitos (Instalação do `uv`)
O `spec-kit` é executado através do gerenciador `uv`. Instale-o uma única vez na máquina:

```bash
# macOS / Linux
curl -LsSf [https://astral.sh/uv/install.sh](https://astral.sh/uv/install.sh) | sh

# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm [https://astral.sh/uv/install.ps1](https://astral.sh/uv/install.ps1) | iex"

```

### 2. Copiar a Estrutura Base

Ao criar um novo repositório limpo, copie as pastas `.spec/`, `docs/`, e os arquivos `AGENTS.md` e `README.md` para a raiz do novo projeto.

### 3. Executar o Fluxo Oficial do Spec-Kit

#### Passo 1: Especificar a Funcionalidade (`/speckit-specify`)

Crie a especificação formal do que precisa ser construído:

```bash
/speckit-specify "Criar a estrutura base do backend NestJS com Fastify, Prisma e Redis seguindo as especificações da pasta .spec/"

```

#### Passo 2: Gerar o Plano Arquitetural (`/speckit-plan`)

Instrua a ferramenta a cruzar a especificação gerada com as regras do seu `.spec/`:

```bash
/speckit-plan "Criar o plano arquitetural, sempre usando a pasta .spec/ como referência para as regras arquiteturais"

```

#### Passo 3: Criar a Lista de Tarefas Atômicas (`/speckit-tasks`)

Quebre a demanda em tarefas pequenas para evitar sobrecarregar a janela de tokens da IA:

```bash
/speckit-tasks

```

#### Passo 4: Executar a Implementação (`/speckit-implement`)

Execute a implementação incremental. Você pode rodar diretamente no terminal ou pedir no seu editor de código (Cursor/Windsurf/Claude) para executar **uma tarefa por vez** do arquivo de tarefas gerado:

```bash
/speckit-implement

```
