'use client';

import React from 'react';
import { FieldComponentProps } from './field.interface';

export const DateField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  error,
  disabled,
}) => {
  const formattedDate = value ? new Date(value).toLocaleDateString('pt-BR') : '-';

  if (mode === 'list') {
    return <span className="text-slate-600 text-xs font-mono">{formattedDate}</span>;
  }

  if (mode === 'view') {
    return (
      <div className="flex flex-col space-y-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {field.label}
        </label>
        <p className="text-sm font-medium font-mono text-slate-800">{formattedDate}</p>
      </div>
    );
  }

  // Parse ISO string to YYYY-MM-DD for date input
  const dateValue = value ? new Date(value).toISOString().split('T')[0] : '';

  return (
    <div className="flex flex-col space-y-1">
      <label className="text-xs font-semibold text-slate-700">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="date"
        value={dateValue}
        disabled={disabled}
        required={field.required}
        onChange={(e) => onChange?.(e.target.value ? new Date(e.target.value).toISOString() : undefined)}
        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:bg-slate-100"
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};
