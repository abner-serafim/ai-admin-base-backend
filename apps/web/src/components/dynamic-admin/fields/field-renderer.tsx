'use client';

import React from 'react';
import { FieldMeta, UiComponentType } from '@shared/contracts';
import { FieldComponentProps, FieldRenderMode } from './field.interface';
import { FIELD_REGISTRY } from './field-registry';
import { TextField } from './text.field';

interface FieldRendererProps {
  field: FieldMeta;
  value: any;
  onChange?: (value: any) => void;
  mode: FieldRenderMode;
  error?: string;
  disabled?: boolean;
}

export const FieldRenderer: React.FC<FieldRendererProps> = (props) => {
  const { field } = props;
  const uiType: UiComponentType = field.uiComponent || 'text';
  const Component = FIELD_REGISTRY[uiType] || TextField;

  return <Component {...props} />;
};
