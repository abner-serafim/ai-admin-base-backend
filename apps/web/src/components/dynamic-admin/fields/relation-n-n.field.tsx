'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bffClient } from '@/services/http/http-client';
import { FieldComponentProps } from './field.interface';

export const RelationNtoNField: React.FC<FieldComponentProps> = ({
  field,
  value = [],
  onChange,
  mode,
  disabled,
}) => {
  const { relation } = field;

  // Global deduplicated cache: fetches relation options only ONCE across all table rows
  const { data: options = [], isLoading } = useQuery({
    queryKey: ['relation-options', relation?.endpoint],
    queryFn: async () => {
      if (!relation?.endpoint) return [];
      const res = await bffClient.get<any[]>(relation.endpoint);
      return res.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes cache
    gcTime: 1000 * 60 * 30,
    enabled: !!relation?.endpoint,
  });

  // Normalize selected IDs
  const selectedIds: (number | string)[] = Array.isArray(value)
    ? value.map((item) =>
        typeof item === 'object' && item !== null
          ? item[relation?.valueKey || 'id']
          : item
      )
    : [];

  // Mode: List & View (Render Badges with names)
  if (mode === 'list' || mode === 'view') {
    if (isLoading) {
      return <span className="text-xs text-slate-400">Carregando...</span>;
    }

    if (selectedIds.length === 0) {
      return <span className="text-xs text-slate-400">-</span>;
    }

    return (
      <div className="flex flex-wrap gap-1.5">
        {selectedIds.map((id) => {
          const opt = options.find((o) => o[relation?.valueKey || 'id'] === id);
          const label = opt ? opt[relation?.labelKey || 'nome'] : `#${id}`;

          return (
            <span
              key={String(id)}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200"
            >
              {label}
            </span>
          );
        })}
      </div>
    );
  }

  // Mode: Create & Edit (Render Multi-Select Checkboxes)
  const handleToggle = (id: number | string) => {
    if (!onChange || disabled) return;
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  if (isLoading) {
    return <div className="p-3 text-xs text-slate-400">Carregando opções...</div>;
  }

  return (
    <div className="flex flex-col space-y-1.5">
      <label className="text-xs font-semibold text-slate-700">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-slate-200 p-3 rounded-xl bg-slate-50/50 max-h-48 overflow-y-auto">
        {options.length === 0 ? (
          <span className="text-xs text-slate-400 col-span-2">Nenhuma opção disponível</span>
        ) : (
          options.map((option) => {
            const id = option[relation?.valueKey || 'id'];
            const label = option[relation?.labelKey || 'nome'];
            const isChecked = selectedIds.includes(id);

            return (
              <label
                key={String(id)}
                className={`flex items-center space-x-2.5 p-2 rounded-lg border text-sm transition cursor-pointer select-none ${
                  isChecked
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-medium'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  disabled={disabled}
                  onChange={() => handleToggle(id)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                />
                <span>{label}</span>
              </label>
            );
          })
        )}
      </div>
    </div>
  );
};
