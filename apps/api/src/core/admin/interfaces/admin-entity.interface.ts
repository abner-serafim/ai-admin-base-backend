import { z } from 'zod';
import { UiComponentType, RelationConfig } from '@shared/contracts';

export type AdminFieldType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'date'
  | 'enum'
  | 'select'
  | 'array'
  | 'json'
  | 'upload';

export type FilterOperator = 'equals' | 'contains' | 'in' | 'gte' | 'lte' | 'startsWith' | 'endsWith';

export interface EnumOption {
  label: string;
  value: string | number;
}

export interface AdminFieldMetadata {
  name: string;
  label: string;
  type: AdminFieldType;
  uiComponent?: UiComponentType;
  primaryKey?: boolean;
  required?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  filterOperator?: FilterOperator;
  searchable?: boolean;
  listable?: boolean;
  viewable?: boolean;
  creatable?: boolean;
  editable?: boolean;
  hiddenInList?: boolean;
  hiddenInForm?: boolean;
  readOnly?: boolean;
  relation?: RelationConfig;
  enumOptions?: EnumOption[];
  zodValidation?: z.ZodTypeAny;
}

export interface AdminEntityDefinition {
  resource: string;
  modelName: string;
  title: string;
  permissionPrefix: string;
  deleteMode?: 'soft' | 'hard';
  fields: AdminFieldMetadata[];
}

export interface AdminQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
  session?: string;
}
