import { FieldMeta } from '@shared/contracts';

export type FieldRenderMode = 'list' | 'view' | 'create' | 'edit';

export interface FieldComponentProps<T = any> {
  field: FieldMeta;
  value: T;
  onChange?: (value: T) => void;
  mode: FieldRenderMode;
  error?: string;
  disabled?: boolean;
}
