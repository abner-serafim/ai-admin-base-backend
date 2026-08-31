'use client';

import React, { useState } from 'react';
import { EntityMeta } from '@shared/contracts';
import { FieldRenderer } from '@/components/dynamic-admin/fields/field-renderer';

interface DynamicFormProps {
  meta: EntityMeta;
  initialData?: any;
  onSubmit: (formData: Record<string, any>) => Promise<void> | void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function DynamicForm({
  meta,
  initialData = {},
  onSubmit,
  onCancel,
  isLoading,
}: DynamicFormProps) {
  const isEdit = initialData && Object.keys(initialData).length > 0;
  const mode = isEdit ? 'edit' : 'create';

  // In edit mode, start password fields as empty string
  const sanitizedInitialData = { ...initialData };
  meta.fields.forEach((f) => {
    if (f.uiComponent === 'password') {
      sanitizedInitialData[f.name] = '';
    }
  });

  const [formData, setFormData] = useState<Record<string, any>>(sanitizedInitialData);

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = { ...formData };

    // In edit mode: omit password field completely if left empty
    if (isEdit) {
      meta.fields.forEach((f) => {
        if (f.uiComponent === 'password') {
          if (!payload[f.name] || payload[f.name].trim() === '') {
            delete payload[f.name];
          }
        }
      });
    }

    onSubmit(payload);
  };

  // Filter fields visible in this mode
  const formFields = meta.fields.filter((field) => {
    if (isEdit) {
      return field.editable !== false;
    }
    return field.creatable !== false;
  });

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm"
    >
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          {isEdit ? `Editar ${meta.title}` : `Novo ${meta.title}`}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Preencha os campos abaixo para {isEdit ? 'atualizar' : 'salvar'} o registro.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {formFields.map((field) => (
          <div
            key={field.name}
            className={
              field.type === 'array' || field.uiComponent === 'password'
                ? 'md:col-span-2'
                : ''
            }
          >
            <FieldRenderer
              field={field}
              value={formData[field.name]}
              mode={mode}
              disabled={isLoading}
              onChange={(val) => handleChange(field.name, val)}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end space-x-3 pt-6 border-t border-slate-100">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/30 transition cursor-pointer disabled:opacity-50"
        >
          {isLoading ? 'Salvando...' : 'Salvar Registro'}
        </button>
      </div>
    </form>
  );
}
