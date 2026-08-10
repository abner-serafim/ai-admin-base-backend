# Engine Administrativo Genérico (`src/core/admin/`)

O **Admin Engine** é um recurso transversal que provê APIs dinâmicas de CRUD (Listagem, Ordenação, Filtros, Visualização por ID, Criação com validação Zod, Edição parcial com Zod e Exclusão com Soft/Hard Delete) a partir do registro de metadados de entidades.

## Documentação de Especificação Técnica

Para detalhes completos da arquitetura, schemas de metadados, validações Zod e exemplos de uso, consulte a especificação oficial:
- [06-metadata-driven-admin-engine.md](file:///home/links/dev/admin/base/.spec/06-metadata-driven-admin-engine.md)

## Endpoints Disponibilizados

- `GET /api/v1/admin/:resource/schema` - Schema Discovery dos campos para renderização no Frontend
- `GET /api/v1/admin/:resource` - Listagem paginada com ordenação (`sortBy`, `sortOrder`) e filtros (`filter[col]=val`)
- `GET /api/v1/admin/:resource/:id` - Visualização do registro por ID
- `POST /api/v1/admin/:resource` - Criação com validação dinamica Zod
- `PATCH /api/v1/admin/:resource/:id` - Edição com validação parcial Zod
- `DELETE /api/v1/admin/:resource/:id` - Exclusão (Soft Delete / Hard Delete)
