'use client';

import React, { useState } from 'react';
import { EntityMeta } from '@shared/contracts';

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
  const [formData, setFormData] = useState<Record<string, any>>(initialData);

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const formFields = meta.fields.filter(
    (field) => (initialData && Object.keys(initialData).length > 0 ? field.editable !== false : field.creatable !== false)
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 border-b pb-3">
        {initialData && Object.keys(initialData).length > 0 ? `Editar ${meta.title}` : `Novo ${meta.title}`}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {formFields.map((field) => (
          <div key={field.name} className="flex flex-col space-y-1">
            <label className="text-xs font-semibold text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            {field.type === 'boolean' ? (
              <select
                value={formData[field.name] ? 'true' : 'false'}
                onChange={(e) => handleChange(field.name, e.target.value === 'true')}
                className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="false">Não</option>
                <option value="true">Sim</option>
              </select>
            ) : field.type === 'enum' && field.options ? (
              <select
                value={formData[field.name] || ''}
                onChange={(e) => handleChange(field.name, e.target.value)}
                className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione...</option>
                {field.options.map((opt) => (
                  <option key={String(opt.value)} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                value={formData[field.name] ?? ''}
                required={field.required}
                onChange={(e) =>
                  handleChange(
                    field.name,
                    field.type === 'number' ? Number(e.target.value) : e.target.value
                  )
                }
                className="rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end space-x-3 pt-4 border-t">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={isLoading}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
    </form>
  );
}
