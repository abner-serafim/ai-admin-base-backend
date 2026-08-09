# API Contracts: Estrutura Base Backend

**Feature**: Estrutura Base Backend NestJS
**API Contracts Spec Reference**: [.spec/03-api-contracts.md](file:///home/links/dev/admin/base/.spec/03-api-contracts.md)

## 1. Endpoints Base

### `GET /health`
Verifica a conectividade e disponibilidade dos serviços de infraestrutura (MySQL e Redis).

- **Headers de Resposta**:
  - `X-Request-ID`: ID único de correlação (ex: `c8d9e2a1-3b4c-4e5f-8a7b-9c0d1e2f3a4b`)
  - `Content-Type`: `application/json`

- **Response (200 OK)**:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Serviços operacionais",
  "data": {
    "status": "ok",
    "services": {
      "database": { "status": "up" },
      "redis": { "status": "up" }
    }
  },
  "meta": {
    "timestamp": "2026-08-09T18:50:00.000Z"
  }
}
```

- **Response (503 Service Unavailable / 539)**:
```json
{
  "success": false,
  "statusCode": 503,
  "error": "Service Unavailable",
  "message": "Falha na conexão com serviços de infraestrutura",
  "details": [
    {
      "field": "database",
      "issue": "Connection timeout"
    }
  ],
  "path": "/health",
  "timestamp": "2026-08-09T18:50:00.000Z"
}
```

---

## 2. Padrões Universais de Resposta

### Contrato de Erro Padrão (RFC 7807)
Aplica-se a qualquer erro 4xx ou 5xx gerado pela API:

```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Dados de entrada inválidos",
  "details": [
    {
      "field": "nome",
      "issue": "O campo nome é obrigatório"
    }
  ],
  "path": "/api/v1/exemplo",
  "timestamp": "2026-08-09T18:50:00.000Z"
}
```

### Contrato de Sucesso Padrão (Envelope)
Aplica-se a qualquer resposta 2xx de sucesso:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operação realizada com sucesso",
  "data": {},
  "meta": {
    "timestamp": "2026-08-09T18:50:00.000Z"
  }
}
```
