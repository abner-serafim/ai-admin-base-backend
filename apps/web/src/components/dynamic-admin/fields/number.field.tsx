'use client';

import React from 'react';
import { FieldComponentProps } from './field.interface';

export const NumberField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  error,
  disabled,
}) => {
  if (mode === 'list') {
    return <span className="font-mono text-xs text-slate-600">{value !== undefined && value !== null ? String(value) : '-'}</span>;
  }

  if (mode === 'view') {
    return (
      <div className="flex flex-col space-y-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {field.label}
        </label>
        <p className="text-sm font-mono font-medium text-slate-800">
          {value !== undefined && value !== null ? String(value) : '-'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-1">
      <label className="text-xs font-semibold text-slate-700">
        {field.label} {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="number"
        value={value ?? ''}
        disabled={disabled}
        required={field.required}
        onChange={(e) => onChange?.(e.target.value === '' ? undefined : Number(e.target.value))}
        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:bg-slate-100"
        placeholder={`Informe ${field.label.toLowerCase()}`}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};
