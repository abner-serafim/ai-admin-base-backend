# Módulo Health

Módulo responsável pela verificação de saúde e disponibilidade dos serviços de infraestrutura (MySQL e Redis).

## Use Cases
- `CheckHealthUseCase`: Testa a conectividade com a réplica de leitura do Prisma e executa PING no Redis.

## Endpoints
- `GET /health`: Retorna status HTTP 200 com payload formatado em Envelope JSON se os serviços estiverem operacionais, ou HTTP 503 caso algum serviço esteja indisponível.
