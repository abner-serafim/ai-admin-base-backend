'use client';

import React, { useState, useId } from 'react';
import { FieldComponentProps } from './field.interface';
import { Eye, EyeOff, Check, X, ShieldAlert } from 'lucide-react';

export const PasswordField: React.FC<FieldComponentProps> = ({
  field,
  value,
  onChange,
  mode,
  error,
  disabled,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState(false);

  const passwordFieldId = useId();
  const confirmFieldId = useId();

  // Hidden in list and view modes
  if (mode === 'list' || mode === 'view') {
    return null;
  }

  const isEdit = mode === 'edit';
  const passwordStr = value ?? '';
  const hasInput = passwordStr.length > 0;

  // Criteria validation
  const rules = [
    {
      id: 'min-length',
      label: 'Mínimo de 8 caracteres',
      valid: passwordStr.length >= 8,
    },
    {
      id: 'uppercase',
      label: 'Ao menos uma letra maiúscula (A-Z)',
      valid: /[A-Z]/.test(passwordStr),
    },
    {
      id: 'lowercase',
      label: 'Ao menos uma letra minúscula (a-z)',
      valid: /[a-z]/.test(passwordStr),
    },
    {
      id: 'number',
      label: 'Ao menos um número (0-9)',
      valid: /[0-9]/.test(passwordStr),
    },
    {
      id: 'special',
      label: 'Ao menos um caractere especial (@$!%*?&#)',
      valid: /[@$!%*?&#]/.test(passwordStr),
    },
  ];

  const passwordsMatch = !hasInput || passwordStr === confirmPassword;

  // In edit mode, confirmation field is revealed only when user types in password
  const showConfirmInput = !isEdit || hasInput;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      {/* Coluna Esquerda: Senha de Acesso + Requisitos de Segurança */}
      <div className="flex flex-col space-y-3">
        <div className="flex flex-col space-y-1">
          <label className="text-xs font-semibold text-slate-700">
            {field.label}{' '}
            {!isEdit && field.required && <span className="text-red-500">*</span>}
            {isEdit && (
              <span className="text-slate-400 font-normal text-xs">
                {' '}
                (deixe em branco para não alterar)
              </span>
            )}
          </label>
          <div className="relative">
            <input
              id={passwordFieldId}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={passwordStr}
              disabled={disabled}
              required={!isEdit && field.required}
              onFocus={() => setTouched(true)}
              onChange={(e) => {
                setTouched(true);
                onChange?.(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:bg-slate-100"
              placeholder={isEdit ? '••••••••' : 'Defina uma senha segura'}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <span className="text-xs text-red-500">{error}</span>}
        </div>

        {/* Interactive Complexity Checklist ("Colinha") - Posicionado logo abaixo da Senha */}
        {touched && hasInput && (
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 animate-in fade-in-0 duration-200">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider block">
              Requisitos de Segurança:
            </span>
            <ul className="space-y-1.5 text-xs">
              {rules.map((rule) => (
                <li
                  key={rule.id}
                  className={`flex items-center space-x-2 transition-colors ${
                    rule.valid ? 'text-emerald-700 font-medium' : 'text-slate-400'
                  }`}
                >
                  {rule.valid ? (
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Coluna Direita: Confirmar Senha */}
      <div className="flex flex-col space-y-3">
        {showConfirmInput ? (
          <div className="flex flex-col space-y-1 animate-in fade-in-0 duration-200">
            <label className="text-xs font-semibold text-slate-700">
              Confirmar Senha {(!isEdit || hasInput) && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
              <input
                id={confirmFieldId}
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                disabled={disabled}
                required={!isEdit || hasInput}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full rounded-xl border pl-3.5 pr-10 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 transition disabled:bg-slate-100 ${
                  confirmPassword && !passwordsMatch
                    ? 'border-red-400 focus:ring-red-500'
                    : 'border-slate-300 focus:ring-indigo-500 focus:border-transparent'
                }`}
                placeholder="Digite a mesma senha novamente"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && !passwordsMatch && (
              <div className="flex items-center space-x-1.5 text-xs text-red-600 mt-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>As senhas digitadas não coincidem.</span>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden md:block" />
        )}
      </div>
    </div>
  );
};
