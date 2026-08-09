# Feature Specification: Estrutura Base Backend NestJS

**Feature Branch**: `001-estrutura-base-backend`

**Created**: 2026-08-09

**Status**: Draft

**Input**: User description: "Criar a estrutura base do backend NestJS com Fastify, Prisma e Redis seguindo as especificações da pasta .spec/"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inicialização do Servidor e Health Checks (Priority: P1)

Como desenvolvedor ou operador de infraestrutura, quero iniciar o servidor HTTP e validar se os serviços essenciais (Aplicação NestJS/Fastify, Banco de Dados MySQL via Prisma e Cache Redis) estão operacionais e saudáveis através de um endpoint estpadronizado de health check.

**Why this priority**: É a fundação absoluta para toda a aplicação. Sem o servidor rodando e a conectividade com banco e cache verificada, nenhuma regra de negócio pode ser executada ou implantada com segurança.

**Independent Test**: Pode ser testado de forma independente iniciando o container/aplicação e efetuando requisição GET para `/health`, retornando status 200 OK com o estado das conexões de banco e cache.

**Acceptance Scenarios**:

1. **Given** a aplicação configurada com variáveis de ambiente válidas, **When** a aplicação é iniciada, **Then** o servidor NestJS/Fastify deve subir na porta especificada emitindo logs estruturados em JSON.
2. **Given** o servidor e os serviços de MySQL e Redis em execução, **When** uma requisição GET é feita para `/health`, **Then** a aplicação retorna status HTTP 200 com payload confirmando saúde dos serviços `database` e `redis`.
3. **Given** a conexão com o banco de dados ou Redis indisponível, **When** uma requisição GET é feita para `/health`, **Then** a aplicação retorna status HTTP 539/503 e loga o erro de infraestrutura adequadamente.

---

### User Story 2 - Tratamento Uniforme de Exceções e Respostas Padrão (Priority: P2)

Como cliente da API (frontend ou serviço externo), quero receber respostas de erro e sucesso em um formato padronizado (RFC 7807 para erros e envelope uniforme para sucessos) e com rastreabilidade via `X-Request-ID`.

**Why this priority**: Garante consistência na comunicação client-server, facilidade de integração no frontend e diagnóstico ágil de problemas em ambiente de produção através do cabeçalho de correlação de requisição.

**Independent Test**: Pode ser testado enviando uma requisição para rota inexistente (404) ou provocando erro sintático na entrada, verificando o cabeçalho `X-Request-ID` e a estrutura RFC 7807 do JSON retornado.

**Acceptance Scenarios**:

1. **Given** qualquer requisição enviada ao backend, **When** a resposta é retornada, **Then** ela deve conter o cabeçalho HTTP `X-Request-ID` e o log correspondente deve incluir o mesmo identificador de correlação.
2. **Given** uma requisição que gera erro de validação ou exceção não tratada, **When** o filtro de exceção processa a falha, **Then** a resposta deve seguir o padrão RFC 7807 (`type`, `title`, `status`, `detail`, `instance`, `timestamp`).

---

### User Story 3 - Proteção de Infraestrutura e Segurança Base (Priority: P3)

Como gestor de segurança e infraestrutura, quero que todas as requisições HTTP passem por proteção automatizada de cabeçalhos de segurança (Helmet), limite de taxa de requisições (Rate Limiting via Redis) e sanitização estrita de payload de entrada.

**Why this priority**: Evita vulnerabilidades comuns da web (OWASP Top 10), protege a aplicação contra ataques de força bruta/DoS e impede injeção de dados maliciosos ou não mapeados nos DTOs.

**Independent Test**: Pode ser testado enviando payloads com propriedades não permitidas para verificar a rejeição automática (400) e realizando requisições em rajada para validar o bloqueio por rate limit (429).

**Acceptance Scenarios**:

1. **Given** uma requisição contendo campos não declarados no DTO de entrada, **When** o pipeline de validação processa a requisição, **Then** a requisição deve ser rejeitada imediatamente com HTTP 400 Bad Request.
2. **Given** requisições excessivas enviadas a partir de um mesmo IP em um curto intervalo de tempo, **When** a taxa limite configurada no Redis for atingida, **Then** o sistema deve retornar HTTP 429 Too Many Requests.

---

### Edge Cases

- O que acontece se o serviço do Redis cair temporariamente durante a execução da aplicação?
- Como o sistema responde quando variáveis de ambiente obrigatórias não são fornecidas na inicialização?
- O que ocorre quando uma requisição recebe payload JSON malformado que ultrapassa o tamanho máximo permitido?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST ser estruturado com o framework NestJS utilizando o `FastifyAdapter` como motor HTTP subjacente.
- **FR-002**: O sistema MUST disponibilizar um módulo Core de banco de dados abstraindo o Prisma Client com suporte à separação de conexões de leitura (`DATABASE_URL_READ`) e escrita (`DATABASE_URL_WRITE`) e estrutura modular de schemas (`prisma/schemas/*.prisma`).
- **FR-003**: O sistema MUST disponibilizar um módulo Core de cache utilizando o Redis para armazenamento em memória de alta performance.
- **FR-004**: O sistema MUST implementar um logger estruturado em formato JSON (utilizando Pino/Fastify Logger) com suporte ao mascaramento automático de campos sensíveis (como senha, token, autorização) e diferenciação de formato por ambiente (legível em `development` e JSON em `production`).
- **FR-005**: O sistema MUST aplicar o identificador único de correlação `X-Request-ID` em todas as requisições HTTP, propagando-o nos logs e no cabeçalho de resposta.
- **FR-006**: O sistema MUST interceptar todas as exceções da aplicação formatando respostas de erro no padrão RFC 7807 (Problem Details for HTTP APIs).
- **FR-007**: O sistema MUST validar rigorosamente os dados de entrada via `ValidationPipe` estrito (`whitelist: true`, `forbidNonWhitelisted: true`).
- **FR-008**: O sistema MUST aplicar cabeçalhos de segurança HTTP via `@fastify/helmet` e proteção de limitação de taxa integrada ao Redis via `@fastify/rate-limit`.
- **FR-009**: O sistema MUST disponibilizar endpoint funcional `/health` para monitoramento de disponibilidade e conectividade dos serviços de infraestrutura (banco e cache).
- **FR-010**: O sistema MUST estruturar a suíte de testes com o runner Vitest configurado para execução de testes unitários da camada de Use Cases e testes de integração E2E.

### Key Entities

- **HealthStatus**: Entidade que representa o estado operacional dos componentes de infraestrutura da aplicação (nome do serviço, status de disponibilidade, tempo de resposta e mensagem de erro se aplicável).
- **ProblemDetails (RFC 7807)**: Entidade que representa a estrutura padronizada de erros retornados pela API (contendo tipo de erro, título, status HTTP, detalhe legível, caminho da instância e timestamp).
- **RequestContext**: Entidade de contexto da requisição que encapsula metadados como identificador único da requisição (`requestId`), endereço IP do cliente, rota acessada, método HTTP e credenciais do usuário quando autenticado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Aplicação é inicializada com sucesso e pronta para receber conexões HTTP em menos de 3 segundos em ambiente de desenvolvimento/container.
- **SC-002**: 100% dos erros HTTP retornados pela API (status 4xx e 5xx) aderem à estrutura padronizada RFC 7807 e contêm o cabeçalho `X-Request-ID`.
- **SC-003**: 100% das requisições enviadas com dados extra/não declarados são rejeitadas na borda da aplicação antes de atingir qualquer regra de negócio.
- **SC-004**: O endpoint `/health` responde a verificações de saúde em menos de 100 milissegundos operando sob condições normais de rede.
- **SC-005**: Suíte inicial de testes unitários e de integração executa via Vitest e finaliza sem erros em tempo reduzido.

## Assumptions

- O ambiente de execução possui instâncias de MySQL 8.x/9.x e Redis operacionais acessíveis via variáveis de ambiente configuradas no arquivo `.env`.
- As especificações descritas na pasta `.spec/` servem como regra inegociável de arquitetura, segurança, banco de dados e padronização da aplicação.
- A validação de permissões RBAC e autenticação via JWT seguirão os padrões estabelecidos na infraestrutura base para os módulos de negócio subsequentes.
