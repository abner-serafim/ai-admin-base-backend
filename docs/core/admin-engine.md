# Engine Administrativo Genérico (`src/core/admin/`)

O **Admin Engine** é um recurso transversal que provê APIs dinâmicas de CRUD (Listagem, Ordenação, Filtros, Visualização por ID, Criação com validação Zod, Edição parcial com Zod, Exclusão com Soft/Hard Delete e Gerenciamento de Sessões de Filtro no Redis) a partir do registro de metadados de entidades.

## Documentação de Especificação Técnica

Para detalhes completos da arquitetura, schemas de metadados, validações Zod e exemplos de uso, consulte as especificações:
- [06-metadata-driven-admin-engine.md](file:///home/links/dev/admin/base/.spec/06-metadata-driven-admin-engine.md)
- [specs/005-admin-session-filters/spec.md](file:///home/links/dev/admin/base/specs/005-admin-session-filters/spec.md)

## Endpoints Disponibilizados

- `GET /api/v1/admin/:resource/schema` - Schema Discovery dos campos para renderização no Frontend
- `GET /api/v1/admin/:resource?session=XYZ` - Listagem paginada com suporte a retenção automática de filtros e ordenação via Redis (`admin:session:{resource}:{sessionId}`)
- `POST /api/v1/admin/:resource/session` - Salva/Atualiza filtros e ordenação em JSON na sessão do Redis
- `GET /api/v1/admin/:resource/session?session=XYZ` - Obtém o estado JSON dos filtros salvos na sessão
- `DELETE /api/v1/admin/:resource/session?session=XYZ` - Remove/reseta os filtros da sessão no Redis
- `GET /api/v1/admin/:resource/:id` - Visualização do registro por ID
- `POST /api/v1/admin/:resource` - Criação com validação dinâmica Zod
- `PATCH /api/v1/admin/:resource/:id` - Edição com validação parcial Zod
- `DELETE /api/v1/admin/:resource/:id` - Exclusão (Soft Delete / Hard Delete)
