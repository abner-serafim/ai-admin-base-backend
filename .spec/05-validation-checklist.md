# CHECKLIST DE VALIDAÇÃO DO BOOTSTRAP (BACKEND STARTER-KIT)

Execute as verificações abaixo na ordem indicada para garantir que a IA seguiu 100% das especificações técnicas definidas na pasta `.spec/`.

---

## 1. Estrutura de Pastas e Módulos

- [ ] **Fastify Adapter:** Verifique se o arquivo `src/main.ts` utiliza o `FastifyAdapter` do `@nestjs/platform-fastify`.
- [ ] **Múltiplos Schemas do Prisma:** 
  - Existe a pasta `prisma/schemas/`?
  - O arquivo `prisma/schema.prisma` possui a linha `previewFeatures = ["prismaSchemaFolder"]`?
  - Existe o arquivo `prisma/schemas/usuarios.prisma` com os modelos `Usuario`, `Perfil` e `UsuarioPerfil`?
- [ ] **Organização DDD/Clean:** A pasta `src/modules/` está dividida em `controllers`, `dto`, `use-cases` e `repositories`?

---

## 2. Banco de Dados e Schemas (MySQL + Prisma)

- [ ] **Auditoria & Soft Delete:** Os modelos possuem os campos `inativo` (boolean), `deletadoEm` (datetime nullable) e os rastreios (`criadoEm`, `criadoPor`, `editadoEm`, `editadoPor`, `deletadoPor`)?
- [ ] **Índices Otimizados:** O campo `deletadoEm` e o campo `login` possuem `@index` configurados nos modelos Prisma?
- [ ] **Migrations:** O comando `npx prisma migrate dev` roda sem erros ao conectar no MySQL?

---

## 3. Segurança, RBAC e Redis

- [ ] **JWT Mínimo:** O `AuthService` gera o JWT contendo **apenas** `{ sub, email }` (sem papéis/permissões dentro do token)?
- [ ] **RBAC via Redis:** O `RbacGuard` executa uma busca de pertencimento em conjunto (`SISMEMBER`) na chave `user:{id}:permissions` no Redis?
- [ ] **Rate Limit & Helmet:** O Fastify possui os plugins `@fastify/rate-limit` e `@fastify/helmet` registrados?
- [ ] **Hasher Moderno:** O hash de senhas está sendo gerado via `Argon2id` (ou `bcrypt`)?

---

## 4. Contratos REST, Respostas e Erros

- [ ] **Envelope de Sucesso:** Uma requisição de sucesso retorna o padrão JSON contendo `{ success: true, statusCode, message, data, meta }`?
- [ ] **Erro RFC 7807:** Uma requisição com dados inválidos (ex: e-mail incorreto) retorna HTTP 400 no formato `{ success: false, statusCode: 400, error, message, details, path, timestamp }`?
- [ ] **Correlation ID:** Os cabeçalhos de resposta HTTP contêm a chave `x-request-id`?

---

## 5. Storage / Uploads Abstraído

- [ ] **Strategy Pattern:** Existe o `StorageModule` com o provedor dinâmico que alterna entre `LocalStorageProvider` e `GcpStorageProvider` com base na variável `STORAGE_DRIVER` do `.env`?

---

## 6. Testes, Logs e Infraestrutura

- [ ] **Vitest:** O comando `npm run test` ou `npx vitest` executa com sucesso utilizando o Vitest como test runner?
- [ ] **Logs Estruturados:** O logger utilizado é o `Pino` (gerando JSON em ambiente diferente de dev)?
- [ ] **Docker Compose:** O comando `docker-compose up -d` sobe os serviços de MySQL, Redis e Adminer sem conflitos de porta?
