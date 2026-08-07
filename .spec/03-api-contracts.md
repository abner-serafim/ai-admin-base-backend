# 03 - ESPECIFICAÇÃO DE CONTRATOS REST, ERROS, RBAC E UPLOADS

## 1. Visão Geral e Padronização de APIs
Este documento define as regras estritas de comunicação REST do backend. Todas as rotas expostas pela aplicação devem seguir os contratos de entrada, saída, tratamento de erros e controle de acesso descritos abaixo para garantir compatibilidade universal com frontends e clientes externos.

---

## 2. Modelos de Resposta HTTP (Envelope Pattern)

Todas as respostas de sucesso enviadas pela API devem obrigatoriamente ser encapsuladas no padrão Envelope JSON.

### A. Resposta de Sucesso Padrão (200 OK, 201 Created)
- **Campos Obrigatórios:** `success` (boolean), `statusCode` (number), `message` (string), `data` (object/array), `meta` (object).

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operação realizada com sucesso",
  "data": {
    "id": 1,
    "nome": "Abner",
    "email": "abner@exemplo.com",
    "inativo": false
  },
  "meta": {
    "timestamp": "2026-08-07T03:50:00.000Z"
  }
}

```

### B. Resposta de Listagem com Paginação (200 OK)

* Listagens de dados devem conter o objeto `meta` preenchido com as métricas de paginação.

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Consulta realizada com sucesso",
  "data": [
    {
      "id": 1,
      "nome": "Abner",
      "email": "abner@exemplo.com"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "totalPages": 15,
    "timestamp": "2026-08-07T03:50:00.000Z"
  }
}

```

---

## 3. Modelo Padrão de Erros (Baseado na RFC 7807 - Problem Details)

Respostas de erro (HTTP 4xx e 5xx) devem seguir uma estrutura previsível, omitindo detalhes de código interno em ambiente de produção.

### A. Estrutura do JSON de Erro

* **`success`:** Sempre `false`.
* **`statusCode`:** O código de status HTTP correspondente.
* **`error`:** O título/categoria do erro HTTP.
* **`message`:** Mensagem legível descrevendo a falha.
* **`details`:** Array contendo os erros de validação de campo (quando aplicável) ou `null`.
* **`path`:** A rota acessada.
* **`timestamp`:** Data e hora no formato ISO 8601.

### B. Exemplo: Erro de Validação de Entrada (400 Bad Request)

```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Dados de entrada inválidos",
  "details": [
    {
      "field": "email",
      "issue": "Formato de e-mail inválido"
    },
    {
      "field": "senha",
      "issue": "A senha deve conter no mínimo 8 caracteres"
    }
  ],
  "path": "/api/v1/usuarios",
  "timestamp": "2026-08-07T03:50:00.000Z"
}

```

### C. Exemplo: Erro de Acesso Negado (403 Forbidden)

```json
{
  "success": false,
  "statusCode": 403,
  "error": "Forbidden",
  "message": "Acesso negado: Permissão insuficiente para executar esta ação",
  "details": null,
  "path": "/api/v1/financeiro/faturas",
  "timestamp": "2026-08-07T03:50:00.000Z"
}

```

---

## 4. Controle de Acesso Baseado em Papéis (RBAC + Redis)

A autorização de usuários utiliza o **Redis** para checagem em tempo sub-milissegundo, desacoplando o payload do JWT das regras de permissão.

### A. Fluxo de Autenticação e Autorização:

1. **JWT Payload:** O token contém apenas a identidade mínima do usuário: `{ "sub": 1, "email": "usuario@exemplo.com" }`.
2. **Estrutura no Redis:**
* **Chave:** `user:{userId}:permissions`
* **Tipo do Dado:** `SET` (conjunto único).
* **Membros do SET:** Strings no formato `"MODULO:ACAO"` (ex: `"FINANCEIRO:add"`, `"FINANCEIRO:view"`, `"USUARIOS:list"`).


3. **Mecânica do RBAC Guard:**
* O middleware/guard extrai o `userId` do JWT validado.
* Lê as permissões da rota via Decorator `@Permissions('FINANCEIRO:add')`.
* Consulta o Redis usando o comando `SISMEMBER user:{userId}:permissions "FINANCEIRO:add"`.
* Retorna HTTP 403 imediatamente caso a permissão não exista no conjunto.



---

## 5. Módulo de Storage Abstraído (Local / GCP Storage)

O envio e gerenciamento de arquivos utiliza o padrão **Strategy Pattern**, permitindo alternar entre o sistema de arquivos local e serviços de Cloud Storage (Google Cloud Storage / Amazon S3) alterando apenas variáveis de ambiente.

### A. Variáveis de Ambiente (`.env`)

```env
# Opções de Driver: 'local' | 'gcp'
STORAGE_DRIVER=local

# Configurações para Driver Local
STORAGE_LOCAL_PATH=./storage/uploads

# Configurações para Driver Cloud (GCP)
GCP_PROJECT_ID=seu-projeto-id
GCP_STORAGE_BUCKET=seu-bucket-name
GCP_KEY_FILE=./config/gcp-credentials.json

```

### B. Interface do Contrato do Storage (`StorageProvider`)

Todo provider de storage deve implementar estritamente a seguinte interface:

```typescript
export interface FileInput {
  filename: string;
  buffer: Buffer;
  mimeType: string;
}

export interface UploadResult {
  fileName: string;
  url: string;
  pathOrKey: string;
  provider: 'local' | 'gcp';
}

export interface StorageProvider {
  upload(file: FileInput): Promise<UploadResult>;
  delete(fileName: string): Promise<void>;
  getSignedUrl(fileName: string, expiresInSeconds?: number): Promise<string>;
}

```

### C. Comportamento dos Drivers:

* **`LocalStorageProvider`:** Armazena os arquivos no disco local dentro do diretório configurado em `STORAGE_LOCAL_PATH` e expõe a URL estática para leitura.
* **`GcpStorageProvider`:** Envia o stream de dados diretamente para o bucket na GCP e gera a URL pública ou assinada (*Signed URL*) temporária.
