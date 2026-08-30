export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'json';

export interface FieldMeta {
  name: string;
  label: string;
  type: FieldType;
  sortable?: boolean;
  filterable?: boolean;
  creatable?: boolean;
  editable?: boolean;
  required?: boolean;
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
