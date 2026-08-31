# Data Model & Contracts: Metadata UI Engine V2

**Feature**: [spec.md](file:///home/links/dev/admin/base/specs/010-metadata-ui-engine-v2-and-routes/spec.md)
**Status**: Completed

## 1. Expanded Metadata Contracts (`packages/contracts/src/metadata/admin.ts`)

```typescript
export type UiComponentType =
  | 'text'
  | 'number'
  | 'password'
  | 'inativo-checkbox'
  | 'date'
  | 'relation-n-n'
  | 'relation-1-n';

export interface RelationConfig {
  endpoint: string;      // Endpoint para buscar as opções (ex: '/admin/perfis')
  valueKey: string;      // Campo chave de valor (ex: 'id')
  labelKey: string;      // Campo chave de exibição (ex: 'nome')
}

export interface FieldMeta {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'array' | 'json';
  uiComponent: UiComponentType;
  
  // Controle de visibilidade por tela
  listable?: boolean;   // Exibe na Tabela? (Default: true)
  viewable?: boolean;   // Exibe na Visualização? (Default: true)
  creatable?: boolean;  // Exibe no Formulário de Criação? (Default: true)
  editable?: boolean;   // Exibe no Formulário de Edição? (Default: true)
  
  required?: boolean;
  relation?: RelationConfig; // Obrigatório quando uiComponent = 'relation-n-n' ou 'relation-1-n'
  options?: Array<{ label: string; value: any }>;
}

export interface EntityMeta {
  route: string;
  modelName: string;
  title: string;
  primaryKey: string;
  permissionPrefix: string;
  fields: FieldMeta[];
}
```

---

## 2. Invariant Rules for Standard Entity Registries

```typescript
export const USUARIO_META: EntityMeta = {
  route: 'usuarios',
  modelName: 'Usuario',
  title: 'Usuários',
  primaryKey: 'id',
  permissionPrefix: 'usuarios',
  fields: [
    { name: 'id', label: 'ID', type: 'number', uiComponent: 'number', listable: true, viewable: true, creatable: false, editable: false },
    { name: 'nome', label: 'Nome Completo', type: 'string', uiComponent: 'text', listable: true, viewable: true, creatable: true, editable: true, required: true },
    { name: 'email', label: 'E-mail', type: 'string', uiComponent: 'text', listable: true, viewable: true, creatable: true, editable: true, required: true },
    { name: 'login', label: 'Login', type: 'string', uiComponent: 'text', listable: true, viewable: true, creatable: true, editable: true, required: true },
    { name: 'senha', label: 'Senha', type: 'string', uiComponent: 'password', listable: false, viewable: false, creatable: true, editable: true, required: true },
    { name: 'inativo', label: 'Status', type: 'boolean', uiComponent: 'inativo-checkbox', listable: true, viewable: true, creatable: false, editable: true },
    {
      name: 'perfis',
      label: 'Perfis de Acesso',
      type: 'array',
      uiComponent: 'relation-n-n',
      listable: true,
      viewable: true,
      creatable: true,
      editable: true,
      relation: { endpoint: '/admin/perfis', valueKey: 'id', labelKey: 'nome' },
    },
    { name: 'criadoEm', label: 'Criado Em', type: 'date', uiComponent: 'date', listable: true, viewable: true, creatable: false, editable: false },
  ],
};
```
