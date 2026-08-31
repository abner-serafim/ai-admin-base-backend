'use client';

import React from 'react';
import { FieldComponentProps } from './field.interface';

export const InativoCheckboxField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  disabled,
}) => {
  const isInativo = Boolean(value);

  if (mode === 'list') {
    if (isInativo) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
          Inativo
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        Ativo
      </span>
    );
  }

  if (mode === 'view') {
    return (
      <div className="flex flex-col space-y-1">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {field.label}
        </label>
        <div>
          {isInativo ? (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
              Inativo
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Ativo
            </span>
          )}
        </div>
      </div>
    );
  }

  // Not shown in creation mode (records start active)
  if (mode === 'create') {
    return null;
  }

  // Edit mode
  return (
    <div className="flex items-center space-x-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50">
      <input
        type="checkbox"
        id={`inativo-${field.name}`}
        checked={isInativo}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
        className="w-4 h-4 rounded border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
      />
      <label
        htmlFor={`inativo-${field.name}`}
        className="text-sm font-medium text-slate-700 cursor-pointer select-none"
      >
        Inativar este registro
      </label>
    </div>
  );
};
