'use client';

import React, { useState } from 'react';
import { FieldComponentProps } from './field.interface';
import { Eye, EyeOff } from 'lucide-react';

export const PasswordField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  error,
  disabled,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  // Hidden in list and view modes
  if (mode === 'list' || mode === 'view') {
    return null;
  }

  const isOptionalInEdit = mode === 'edit';

  return (
    <div className="flex flex-col space-y-1">
      <label className="text-xs font-semibold text-slate-700">
        {field.label}{' '}
        {!isOptionalInEdit && field.required && <span className="text-red-500">*</span>}
        {isOptionalInEdit && (
          <span className="text-slate-400 font-normal text-xs"> (deixe em branco para não alterar)</span>
        )}
      </label>
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value ?? ''}
          disabled={disabled}
          required={!isOptionalInEdit && field.required}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:bg-slate-100"
          placeholder={isOptionalInEdit ? '••••••••' : 'Defina uma senha'}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};
