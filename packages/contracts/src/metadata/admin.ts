export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'json' | 'array';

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
  type: FieldType;
  uiComponent?: UiComponentType;
  
  // Controle de visibilidade por tela
  listable?: boolean;   // Exibe na Tabela? (Default: true)
  viewable?: boolean;   // Exibe na Visualização? (Default: true)
  creatable?: boolean;  // Exibe no Formulário de Criação? (Default: true)
  editable?: boolean;   // Exibe no Formulário de Edição? (Default: true)
  
  sortable?: boolean;
  filterable?: boolean;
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
