'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { bffClient } from '@/services/http/http-client';
import { FieldComponentProps } from './field.interface';

export const RelationOneToNField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  disabled,
}) => {
  const { relation } = field;

  const { data: options = [], isLoading } = useQuery({
    queryKey: ['relation-options', relation?.endpoint],
    queryFn: async () => {
      if (!relation?.endpoint) return [];
      const res = await bffClient.get<any[]>(relation.endpoint);
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
    enabled: !!relation?.endpoint,
  });

  const selectedId = typeof value === 'object' && value !== null ? value[relation?.valueKey || 'id'] : value;
  const currentOption = options.find((o) => o[relation?.valueKey || 'id'] === selectedId);

  if (mode === 'list') {
    if (isLoading) return <span className="text-xs text-slate-400">...</span>;
    return (
      <span className="text-slate-700 text-sm">
        {currentOption ? currentOption[relation?.labelKey || 'nome'] : selectedId ? `#${selectedId}` : '-'}
      </span>
    );
  }

  if (mode === 'view') {
    return (
      <div className="flex flex-col space-y-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {field.label}
        </label>
        <p className="text-sm font-medium text-slate-800">
          {currentOption ? currentOption[relation?.labelKey || 'nome'] : selectedId ? `#${selectedId}` : '-'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1">
      <label className="text-xs font-semibold text-slate-700">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <select
        value={selectedId ?? ''}
        disabled={disabled || isLoading}
        required={field.required}
        onChange={(e) => onChange?.(e.target.value === '' ? undefined : Number(e.target.value))}
        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:bg-slate-100"
      >
        <option value="">Selecione...</option>
        {options.map((opt) => {
          const id = opt[relation?.valueKey || 'id'];
          const label = opt[relation?.labelKey || 'nome'];
          return (
            <option key={String(id)} value={id}>
              {label}
            </option>
          );
        })}
      </select>
    </div>
  );
};
