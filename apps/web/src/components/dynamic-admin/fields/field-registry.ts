import React from 'react';
import { UiComponentType } from '@shared/contracts';
import { FieldComponentProps } from './field.interface';
import { TextField } from './text.field';
import { NumberField } from './number.field';
import { PasswordField } from './password.field';
import { InativoCheckboxField } from './inativo-checkbox.field';
import { DateField } from './date.field';
import { RelationNtoNField } from './relation-n-n.field';
import { RelationOneToNField } from './relation-1-n.field';

export const FIELD_REGISTRY: Record<UiComponentType, React.FC<FieldComponentProps>> = {
  'text': TextField,
  'number': NumberField,
  'password': PasswordField,
  'inativo-checkbox': InativoCheckboxField,
  'date': DateField,
  'relation-n-n': RelationNtoNField,
  'relation-1-n': RelationOneToNField,
};
