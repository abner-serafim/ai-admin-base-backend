# 01 - ESPECIFICAÇÃO DE ARQUITETURA E REGRA GERAL (BACKEND STARTER-KIT)

## 1. Visão Geral e Filosofia
Este documento define as especificações arquiteturais obrigatórias para a construção do backend. O objetivo é fornecer uma estrutura de altíssima produtividade, padronizada para desenvolvimento auxiliado por IA, resiliente, segura e pronta para alta escala.

---

## 2. Stack Tecnológica Core

| Componente | Tecnologia Escolhida | Justificativa |
| :--- | :--- | :--- |
| **Runtime & Linguagem** | Node.js 26 (TypeScript) em Alpine 3.23 | Tipagem estrita, performance e imagem minimalista de container. |
| **Framework Web** | NestJS + FastifyAdapter | Estrutura opinativa rígida com a velocidade do Fastify. |
| **ORM** | Prisma ORM (`prismaSchemaFolder`) | Suporte nativo a múltiplos arquivos `.prisma` por módulo. |
| **Banco de Dados Relacional** | MySQL 9.7 (Engine InnoDB) | Banco de produção padronizado com InnoDB e suporte a JSON. |
| **Cache & Sessão/RBAC** | Redis 8.10 | Leitura sub-milissegunda de permissões e suporte a rate-limit. |
| **Runner de Testes** | Vitest | Execução ultrarrápida, suporte nativo a ESM/TypeScript. |
| **Segurança & Hasher** | Argon2id + Helmet + Rate-Limit | Proteção estrita OWASP contra força bruta e DoS. |

---

## 3. Estrutura e Organização do Repositório (Polyrepo)

O backend deve residir em um repositório Git próprio (totalmente isolado do frontend), utilizando uma variação de Clean Architecture / DDD dividida por módulos de domínio:

```text
.spec/                           # Kit de documentação e prompts para IA
 ├── 01-architecture-spec.md
 ├── 02-database-spec.md
 ├── 03-api-contracts.md
 └── 04-prompts-bootstrap.md
prisma/
 ├── schema/                    # Schemas divididos por contexto/módulo
      ├── schema.prisma         # Configurações globais (datasource e generator)
      └── usuarios.prisma       # Entidades de Usuários, Perfis e Permissões
src/
 ├── config/                    # Validação e parsing de variáveis de ambiente (.env)
 ├── core/                      # Módulos transversais inalteráveis
 │   ├── database/              # Instância do Prisma Client com extensão
 │   ├── redis/                 # Cliente e helpers Redis
 │   ├── security/              # Guards de RBAC, JWT e Hasher (Argon2id)
 │   ├── storage/               # Strategy Pattern de Uploads (Local vs Cloud)
 │   └── interceptors/          # Envelope de Respostas HTTP e Exception Filters (RFC 7807)
 └── modules/                   # Módulos de negócio da aplicação
     └── [nome-do-modulo]/
         ├── controllers/       # Handlers HTTP
         ├── dto/               # Schemas de Entrada (Zod/class-validator) e Saída
         ├── use-cases/         # Regra de negócio pura (método único execute())
         │    ├── [use-case].ts
         │    └── [use-case].spec.ts # Teste unitário em Vitest
         └── repositories/      # Interfaces e implementações do Prisma

```

---

## 4. Diretrizes de Segurança (Security Spec)

1. **Autenticação Stateless via JWT:**
* O JWT deve carregar o payload mínimo: `{ sub: userId, email: string }`.
* **NÃO** incluir roles ou permissões dentro do payload do JWT.


2. **Autorização RBAC via Redis:**
* Toda verificação de permissão lê a chave `user:{userId}:permissions` no Redis em formato de `SET` (`SISMEMBER`).
* Rotas protegidas devem usar o decorator `@Permissions('MODULO:ACAO')`.


3. **Proteção da Entrada de Dados:**
* Sanitização ativada com `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`.
* Hashes de senha gerados usando `Argon2id`.


4. **Proteção da Infraestrutura:**
* Headers configurados via `@fastify/helmet`.
* Rate limit habilitado globalmente via `@fastify/rate-limit` integrado ao Redis.



---

## 5. Estratégia e Padrões de Teste (Testing Spec)

1. **Testes Unitários (Vitest):**
* Cobertura obrigatória para a camada de **Use Cases**.
* Dependências externas (Repositórios Prisma, Redis, Storage) devem ser mockadas através de interfaces/classes dublês.
* Nomenclatura dos arquivos: `*.spec.ts` colocados na mesma pasta do arquivo testado.


2. **Testes de Integração/E2E:**
* Testam controllers e rotas completas chamando a instância do Fastify via `supertest`.
* Devem validar os status codes HTTP e a estrutura do Envelope Padrão de Resposta.



---

## 6. Prevenção de Refatoração / Suporte à Escala (Offloading em Go)

A aplicação nasce pronta para escalar horizontalmente:

* **Separação de Leitura/Escrita:** O repositório Prisma deve suportar as variáveis `DATABASE_URL_WRITE` e `DATABASE_URL_READ`.
* **Estratégia de Microserviços em Go:** Caso um módulo atinja tráfego extremo, a regra de negócio pode ser extraída para um serviço Go que lerá as mesmas chaves do Redis e tabelas do MySQL sem quebrar o contrato REST do frontend.

---

## 7. Diretrizes de Logging e Observabilidade (Logging Spec)

1. **Structured JSON Logging (Pino / Fastify Logger):**
   - Proibido o uso de `console.log()`. Todos os logs devem ser gerados via logger estruturado em formato JSON.
   - Em ambiente local (`development`), habilitar formatação legível (`pino-pretty`). Em produção (`production`), emitir JSON puro em `stdout`.

2. **Rastreabilidade com Correlation ID (`X-Request-ID`):**
   - Todo log deve conter os campos contextuais automáticos: `requestId`, `method`, `url`, `ip` e `userId` (se autenticado).
   - O `X-Request-ID` deve ser retornado no cabeçalho da resposta HTTP para permitir suporte ao cliente.

3. **Mapeamento de Níveis (Log Levels):**
   - `error`: Falhas internas de sistema (5xx, exceções não tratadas, erros de banco de dados).
   - `warn`: Comportamentos inesperados contornáveis ou falhas de validação/autenticação repetitivas (4xx).
   - `info`: Eventos importantes de negócio (ex: usuário criado, pedido faturado).
   - `debug`: Detalhes de execução para ambiente de desenvolvimento.

4. **Sanitização Automática (Data Redaction):**
   - O logger deve mascarar automaticamente campos sensíveis no payload e headers: `senha`, `password`, `token`, `authorization`, `creditCard`.
