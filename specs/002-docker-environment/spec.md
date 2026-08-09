# Feature Specification: Configuração de Ambiente Docker (Dev & Prod)

**Feature Branch**: `002-docker-environment`

**Created**: 2026-08-09

**Status**: Draft

**Input**: User description: "Montar o docker do projeto com o banco mysql 9.7 e o redis 8.10, junto com um alpine 3.23 e node 26. Atualizar as spec para ter o conhecimento dessas mudanças, a ideia é rodar o docker compose com o modelo de dev, agora já o prod deveria rodar informando um arquivo compose com .prod no nome"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Execução do Ambiente de Desenvolvimento (Priority: P1)

Como desenvolvedor, quero subir todo o ambiente de desenvolvimento (API em Node 26 + Alpine 3.23 com live-reload, MySQL 9.7 e Redis 8.10) utilizando apenas o comando padrão `docker-compose up`, para ter paridade instantânea entre o ambiente local e a infraestrutura de containers.

**Why this priority**: É a forma primária de desenvolvimento diário dos engenheiros de software, garantindo inicialização rápida, montagem de volumes locais para desenvolvimento e conexões pré-configuradas sem etapas manuais.

**Independent Test**: Pode ser verificado executando `docker-compose up -d` a partir da raiz do projeto e confirmando se a API responde no endpoint `/health` conectada aos containers de MySQL 9.7 e Redis 8.10.

**Acceptance Scenarios**:

1. **Given** o Docker e Docker Compose instalados no hospedeiro, **When** o comando `docker-compose up` é executado, **Then** os containers da API (Node 26 + Alpine 3.23), MySQL 9.7 e Redis 8.10 sobem em rede dedicada e integrados.
2. **Given** alterações no código-fonte em `src/`, **When** um arquivo é salvo no hospedeiro, **Then** o container da API em modo desenvolvimento recompila/recarrega automaticamente o processo (live-reload/watch).

---

### User Story 2 - Orquestração e Build de Produção (Priority: P2)

Como engenheiro de DevOps/SRE, quero executar a orquestração da aplicação em ambiente de produção utilizando um arquivo com sufixo `.prod` (`docker-compose.prod.yml`), de forma que o container da API execute em imagem otimizada multi-stage (Node 26 em Alpine 3.23), sem dependências de dev, sem montagem de volume de código local e emitindo logs JSON puros.

**Why this priority**: Garante isolamento estrito entre as configurações de desenvolvimento e produção, prevenindo vazamento de código de dev, reduzindo a superfície de ataque e tamanho da imagem final.

**Independent Test**: Pode ser testado executando `docker-compose -f docker-compose.prod.yml up --build` e verificando que a imagem compilada não possui dependências de desenvolvimento e roda o servidor em modo produção (`node dist/main`).

**Acceptance Scenarios**:

1. **Given** o arquivo `docker-compose.prod.yml` e o Dockerfile multi-stage, **When** o comando `docker-compose -f docker-compose.prod.yml up -d` é executado, **Then** o build de produção é gerado e o serviço é iniciado com otimização de produção.
2. **Given** a aplicação em execução no ambiente de produção, **When** logs são emitidos pelo processo, **Then** eles saem em formato JSON estruturado direto no `stdout` sem o formatador `pino-pretty`.

---

### User Story 3 - Atualização da Documentação Viva de Arquitetura (Priority: P3)

Como agente de IA ou desenvolvedor, quero que as especificações da pasta `.spec/` e `AGENTS.md` reflitam as versões exatas do ambiente containerizado (Node.js 26 em Alpine 3.23, MySQL 9.7 e Redis 8.10) e os comandos oficiais de Docker Compose (dev vs prod).

**Why this priority**: Garante o alinhamento de contexto de todas as IAs e desenvolvedores futuros com as diretrizes do repositório, evitando discrepâncias de versões e comandos.

**Independent Test**: Leitura dos arquivos em `.spec/` e `AGENTS.md` verificando a presença explícita das referências às versões Node 26, Alpine 3.23, MySQL 9.7, Redis 8.10 e aos arquivos compose (`docker-compose.yml` e `docker-compose.prod.yml`).

**Acceptance Scenarios**:

1. **Given** os arquivos de especificação em `.spec/` e `AGENTS.md`, **When** inspecionados, **Then** devem conter explicitamente as definições de containerização de dev e prod.

---

### Edge Cases

- O que acontece se a porta padrão do MySQL (3306) ou Redis (6379) já estiver em uso na máquina hospedeira ao subir o compose?
- Como a aplicação se comporta na primeira execução quando o container do MySQL ainda está inicializando as tabelas e não aceita conexões imediatamente (delay de inicialização do banco)?
- Como garantir que as dependências compiladas nativamente (como Argon2) funcionem perfeitamente dentro da imagem Linux Alpine 3.23?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O projeto MUST disponibilizar um `Dockerfile` otimizado em multi-stage build utilizando Node.js 26 sobre a distribuição Linux Alpine 3.23.
- **FR-002**: O projeto MUST disponibilizar um arquivo `docker-compose.yml` pré-configurado para o ambiente de desenvolvimento local (incluindo o banco MySQL 9.7, o cache Redis 8.10 e o container da API em watch mode).
- **FR-003**: O projeto MUST disponibilizar um arquivo `docker-compose.prod.yml` dedicado para execução em ambiente de produção (executando o container da API com o build final `dist/main.js` sem live-reload e sem bind mount de código).
- **FR-004**: O container da API MUST aguardar/tolerar a prontidão dos serviços de banco de dados e cache (MySQL 9.7 e Redis 8.10) antes da execução de requisições.
- **FR-005**: O arquivo de especificação `.spec/01-architecture-spec.md` MUST ser atualizado registrando as versões exatas do ambiente: Node.js 26, Alpine 3.23, MySQL 9.7 e Redis 8.10.
- **FR-006**: O arquivo `AGENTS.md` e a documentação em `docs/` MUST ser atualizados incluindo as instruções exatas de execução em desenvolvimento (`docker-compose up`) e em produção (`docker-compose -f docker-compose.prod.yml up`).

### Key Entities

- **DockerContainerConfig**: Configuração de serviço containerizado (nome da imagem, versão da distribuição, portas expostas, variáveis de ambiente e volumes).
- **EnvironmentComposeProfile**: Perfil de orquestração do Docker Compose especificando o modo de execução (`dev` via `docker-compose.yml` ou `prod` via `docker-compose.prod.yml`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O ambiente de desenvolvimento sobe completamente com `docker-compose up -d` e fica 100% funcional e com health check respondendo OK em menos de 30 segundos na primeira inicialização.
- **SC-002**: O build da imagem de produção via `docker-compose -f docker-compose.prod.yml build` gera uma imagem Alpine limpa, sem pacotes de desenvolvimento.
- **SC-003**: 100% da documentação de arquitetura na pasta `.spec/` e `AGENTS.md` refletem as versões Node.js 26, Alpine 3.23, MySQL 9.7 e Redis 8.10.

## Assumptions

- O Docker Engine e o suporte a Docker Compose estão instalados e disponíveis no ambiente do usuário (incluindo ambientes WSL2/Linux).
- As imagens oficiais do MySQL 9.7 (ou tag equivalente estável da série 9) e Redis 8.10 (ou tag equivalente estável da série 8) estão disponíveis no Docker Hub.
