# 🤖 DIRETRIZES PARA AGENTES DE IA (AGENTS.md)

Este documento contém regras rígidas de execução para agentes de IA autônomos e assistentes de código (Cursor, Windsurf, Devin, Cline, etc.) operando neste repositório.

**⚠️ Você deve ler e seguir rigorosamente estas instruções ANTES de sugerir ou executar qualquer comando ou alteração de código.**

---

## 1. Regra de Isolamento de Contexto (Otimização de Prompt)
Para evitar o consumo excessivo da janela de contexto e alucinações, siga o fluxo de localização via documentação:
- **NÃO** faça scan aleatório por toda a base de código do projeto (`src/**/*`).
- Consulte primeiramente o arquivo `docs/index.md` para mapear onde residem as regras de negócio, os contratos e os módulos.
- Carregue para o seu contexto apenas os arquivos do módulo específico que você precisa alterar e as especificações centrais da pasta `.spec/` se houver dúvida de arquitetura.

## 2. Padrões Arquiteturais e de Código
- Siga 100% o que está definido nos arquivos da pasta `.spec/`. Nenhuma configuração estabelecida lá (como FastifyAdapter, Vitest, Pino, RFC 7807) pode ser substituída ou removida sem autorização explícita do usuário.
- Se for criar um novo módulo, replique a estrutura exata exigida pelo projeto NestJS: `controllers`, `dto`, `use-cases` e `repositories`.

## 3. Regras de Execução de Comandos (Ambiente e Node.js)
Este projeto exige um ambiente estrito containerizado (Node.js 26 sobre Alpine 3.23, MySQL 9.7 e Redis 8.10).
Quando o usuário solicitar a execução de um comando no terminal (ex: criação de migration, rodar testes, build), você **deve seguir obrigatoriamente** uma destas duas opções:

### A. Execução Preferencial (Docker Compose)
Como o ambiente de desenvolvimento é prioritariamente containerizado, execute os comandos através do Docker Compose:

* **Desenvolvimento (padrão):**
  * Subir serviços em dev: `docker-compose up -d`
  * Rodar migrations: `docker-compose exec api npx prisma migrate dev`
  * Rodar testes: `docker-compose exec api npm run test`

* **Produção:**
  * Subir serviços em produção: `docker-compose -f docker-compose.prod.yml up -d --build`

### B. Execução Alternativa (Ambiente Local)
Se a execução precisar ocorrer diretamente na máquina do hospedeiro:
- Garanta o Node.js 26 (ou versão LTS recente compatível).
- Nunca execute `npm install` globalmente (`-g`) sem permissão expressa; instale dependências localmente.

## 4. Gestão de Banco de Dados e Prisma
- **Nunca altere o banco de dados diretamente via SQL.** 
- Todas as alterações de estrutura de tabelas devem ser feitas modificando os arquivos `.prisma` dentro da pasta `prisma/schemas/`.
- Após alterar o schema, gere a migration executando: `docker-compose exec api npx prisma migrate dev --name <nome-da-migracao>`.

## 5. Regra de Ouro para Documentação Viva (Automanutenção)

A pasta `docs/` deve refletir fielmente o estado atual do código. Toda IA/Agente que trabalhar neste repositório tem a obrigação de seguir este fluxo:

1. **Módulo Existente (Manutenção/Melhoria):**
   - Antes de alterar um módulo, leia o arquivo correspondente em `docs/modules/[modulo].md`.
   - Se a sua alteração modificar rotas, regras de negócio, DTOs ou comportamentos, você **deve atualizar o arquivo `docs/modules/[modulo].md`** ao finalizar a tarefa.

2. **Novo Módulo (Criação):**
   - Ao criar um novo módulo no código (`src/modules/[novo-modulo]/`), você **deve obrigatoriamente criar o arquivo `docs/modules/[novo-modulo].md`** descrevendo os Use Cases, DTOs, entidades afetadas e endpoints.
   - Adicione o link do novo módulo na lista do arquivo `docs/modules/index.md`.

## 6. Manutenção e Evolução da Camada Core (`src/core/`)

A pasta `src/core/` contém a infraestrutura transversal e os invariantes da aplicação (Prisma Service, Redis Service, Guards, Exception Filters, Envelope Interceptors e Storage Strategies).

- **Proibição de Código de Negócio:** Nenhuma regra de negócio de domínio (ex: regra de faturamento, validação de usuário) deve ser colocada dentro de `src/core/`. O Core deve conter **apenas** abstrações e utilitários de infraestrutura.
- **Automanutenção da Documentação do Core:** Caso você altere, corrija ou adicione um novo recurso transversal em `src/core/` (ex: adicionar um novo provider de storage ou um novo interceptor), você **deve obrigatoriamente criar ou atualizar o arquivo correspondente em `docs/core/[recurso].md`** e registrar o link no arquivo `docs/core/index.md`.
