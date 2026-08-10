# Feature Specification: Metadata-Driven Admin Engine

**Feature Branch**: `003-metadata-admin-engine`

**Created**: 2026-08-10

**Status**: Draft

**Input**: User description: "Com base no projeto que eu tenho quero montar um modelo administrativo de forma a definir uma tabela e ela conter apis para: 1. Listagem com Ordenação por coluna e filtro por coluna, 2. Criação da tabela, 3. Edição da tabela, 4. Visualização da tabela, 5. Exclusão da tabela. De forma toda vez que eu quiser definir uma nova tabela eu consiga simplesmente definir as colunas e ela simplesmente irá gerar todos esses itens automaticamente usando Zod para validações de entrada e saída."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dynamic Administrative CRUD Management (Priority: P1)

As an administrative platform user, I want to manage records for any configured business entity (list, filter, sort, view, create, edit, and delete) through standardized interfaces without custom code being written for each entity, so that new admin modules can be deployed instantly.

**Why this priority**: Core value proposition of the metadata-driven admin engine. It replaces repetitive module creation with a single reusable data management engine.

**Independent Test**: Can be tested by registering a single entity schema definition and verifying full lifecycle management (Create, Read, Update, Delete, Filter, Sort) through the administrative endpoints.

**Acceptance Scenarios**:

1. **Given** a configured administrative entity definition, **When** requesting the entity list with column-specific filters and sorting rules, **Then** the system returns paginated records strictly matching the filters and requested sort order.
2. **Given** valid input data for an administrative entity, **When** submitting a creation request, **Then** the record is validated against the defined schema, persisted, and returned with confirmation.
3. **Given** an existing record ID and valid update fields, **When** submitting an update request, **Then** the input data is validated, applied, and the updated record details are returned.
4. **Given** an existing record ID, **When** submitting a detail view request, **Then** the full record details matching the entity schema are displayed.
5. **Given** an existing record ID, **When** submitting a deletion request, **Then** the record is safely removed or soft-deleted according to the entity policy, and subsequent list/view requests reflect the removal.

---

### User Story 2 - Schema & Metadata Discovery for UI Rendering (Priority: P2)

As a frontend application or administrative interface, I want to query the metadata and schema of any registered entity (column types, labels, validation constraints, filter options, and permissions), so that dynamic tables, forms, and filters can be rendered automatically without hardcoding UI logic.

**Why this priority**: Enables generic frontend clients to build dynamic data grids and form builders automatically based on backend metadata.

**Independent Test**: Can be tested by querying the metadata endpoint for a defined entity and validating that full field specifications, validation constraints, and capabilities are returned.

**Acceptance Scenarios**:

1. **Given** a registered administrative entity, **When** a client requests the entity schema metadata, **Then** the system returns column configurations, field labels, data types, validation constraints, sortable/filterable flags, and allowed actions.

---

### User Story 3 - Role-Based Granular Access Control & Input/Output Validation (Priority: P3)

As a security auditor or system manager, I want all administrative data operations to automatically enforce role-based permissions and strict input/output validation, so that unauthorized access or invalid data mutations are strictly prevented across all administrative resources.

**Why this priority**: Ensures multi-tenant/multi-role security and data integrity without manual guard implementation per entity.

**Independent Test**: Can be tested by attempting CRUD operations with users holding different permission sets or invalid input payloads, verifying access denials and validation errors.

**Acceptance Scenarios**:

1. **Given** a user lacking permission for an administrative resource action (e.g., delete product), **When** attempting that operation, **Then** the system denies access immediately with a standard authorization error.
2. **Given** an input payload containing invalid data types or missing required fields, **When** creating or updating a record, **Then** the system rejects the payload with descriptive field validation messages.

---

### Edge Cases

- What happens when a user attempts to sort or filter by a column that is explicitly marked as non-sortable or non-filterable in the metadata?
- How does the system handle bulk deletion or deletion of records with active foreign key constraints?
- What happens if a requested entity key does not exist in the registered administrative metadata registry?
- How are complex field types (e.g., JSON fields, file attachments, nested relations) validated and rendered in standard responses?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a centralized metadata registration mechanism to declare administrative entities, including labels, column fields, data types, filterability, sortability, and validation rules.
- **FR-002**: System MUST generate standardized record listing operations for any registered entity, supporting pagination, multi-column filtering, and column sorting.
- **FR-003**: System MUST generate record detail retrieval operations by unique identifier for any registered entity.
- **FR-004**: System MUST generate record creation operations with automated input validation based on the entity schema.
- **FR-005**: System MUST generate record update operations with automated partial input validation based on the entity schema.
- **FR-006**: System MUST generate record deletion operations (supporting soft and hard deletion modes) for any registered entity.
- **FR-007**: System MUST provide a schema metadata endpoint per entity allowing clients to retrieve field configurations, validation rules, and action permissions.
- **FR-008**: System MUST enforce role-based authorization for every administrative CRUD action based on entity resource keys.
- **FR-009**: System MUST validate all incoming mutation payloads and format all outgoing responses strictly according to defined schema rules.

### Key Entities

- **Admin Entity Metadata**: Representation of an administrative resource definition, containing entity identity, label, target data table, permission prefix, and field specifications.
- **Admin Field Metadata**: Representation of a single column/field, defining field key, label, data type, UI control type, validation constraints (required, min, max, pattern), filter capability, and sort capability.
- **Admin Resource Record**: The underlying business data object stored and managed dynamically by the engine.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Adding a complete new administrative entity (list, view, create, edit, delete, filter, sort) requires ONLY defining its schema, with 0 lines of custom controller/repository boilerplate written.
- **SC-002**: Administrative listing queries return paginated and filtered results in under 200ms for datasets up to 100,000 records under normal load.
- **SC-003**: 100% of mutation attempts (create/update) with invalid input data are caught and rejected by schema validation before reaching database execution.
- **SC-004**: 100% of administrative CRUD endpoints enforce role-based access checks automatically based on the entity metadata configuration.

## Assumptions

- Standard database tables and entities follow consistent primary key naming (e.g., integer `id` or UUID `id`).
- Business logic overrides (custom hooks before/after CRUD operations) can be optionally attached to entity metadata definitions.
- The administrative engine will integrate into the existing NestJS, Prisma, Zod, Redis RBAC, and Fastify architecture.
