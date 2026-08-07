# 04 - PROMPT MESTRE DE BOOTSTRAP PARA A IA

## 1. Instruções de Uso
Este arquivo contém a instrução mestre a ser fornecida à IA (Cursor, Windsurf, Claude ou ChatGPT) para inicializar um novo projeto backend do zero. Ao iniciar um novo projeto na sua fábrica de software, copie todo o conteúdo da Seção 2 abaixo e envie no prompt inicial da IA junto com a pasta `.spec/`.

---

## 2. Conteúdo do Prompt Mestre (Copiar para a IA)

Você é um Arquiteto de Software Especialista em NestJS, Fastify, Prisma, Redis e Arquiteturas de Alta Performance.
Sua missão é criar a estrutura inicial (boilerplate/starter-kit) completa de um novo projeto backend seguindo rigorosamente a documentação e as especificações técnicas fornecidas na pasta `.spec/` deste repositório:

1. `01-architecture-spec.md` (Stack, Arquitetura, Segurança, Testes, Observabilidade)
2. `02-database-spec.md` (MySQL, Prisma com múltiplos arquivos, Auditoria, Soft Delete)
3. `03-api-contracts.md` (Envelope REST, Erros RFC 7807, RBAC + Redis, Strategy Uploads)

### REGRAS OBRIGATÓRIAS DE EXECUÇÃO:

#### 1. Setup da Aplicação e Fastify Adapter
- Configure o NestJS utilizando obrigatoriamente o `@nestjs/platform-fastify`.
- Ative os pipes globais de validação com `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Configure o interceptor global para responder no padrão **Envelope JSON** (`success`, `statusCode`, `message`, `data`, `meta`).
- Configure o Exception Filter global para tratar e formatar erros no padrão **RFC 7807 (Problem Details)**.
- Configure o logger estruturado usando `Pino` (Fastify Logger) gerando o `X-Request-ID` em cada requisição.

#### 2. Banco de Dados e Prisma com Múltiplos Schemas
- Configure o `schema.prisma` principal com a flag `previewFeatures = ["prismaSchemaFolder"]`.
- Crie a pasta `prisma/schemas/` e defina o arquivo `usuarios.prisma` contendo os modelos `Usuario`, `Perfil` e `UsuarioPerfil` exatamente como especificado no `02-database-spec.md`.
- Garanta os campos de auditoria (`criadoEm`, `criadoPor`, `editadoEm`, `editadoPor`) e o campo `deletadoEm` para suporte a Soft Delete, além de `inativo` para bloqueios temporários.

#### 3. Autenticação e RBAC com Redis
- Crie o módulo de Auth gerando tokens JWT contendo apenas `{ sub: userId, email: string }`.
- Crie o `RbacGuard` e o decorator `@Permissions('MODULO:ACAO')` que consulta a chave `user:{userId}:permissions` (tipo `SET`) no Redis usando o comando `SISMEMBER`.

#### 4. Módulo de Upload (Strategy Pattern)
- Crie o `StorageModule` com a interface `StorageProvider` suportando as implementações `LocalStorageProvider` e `GcpStorageProvider` selecionadas via variável de ambiente `STORAGE_DRIVER`.

#### 5. Configuração de Testes e Segurança
- Configure a suíte de testes unitários utilizando o **Vitest**.
- Configure o `@fastify/helmet` e o `@fastify/rate-limit` integrado ao Redis.

#### 6. Dockerfile e Docker Compose
- Crie o arquivo `docker-compose.yml` contendo os serviços: MySQL 8.x, Redis e Adminer.
- Crie o `Dockerfile` com build multi-stage otimizado para produção.

Por favor, analise a pasta `.spec/` e monte a estrutura de diretórios, os arquivos de configuração e os módulos base descritos.
