'use client';

import React from 'react';
import { EntityMeta } from '@shared/contracts';

interface DynamicDataTableProps {
  meta: EntityMeta;
  data: any[];
  isLoading?: boolean;
  onEdit?: (record: any) => void;
  onDelete?: (record: any) => void;
}

export function DynamicDataTable({
  meta,
  data,
  isLoading,
  onEdit,
  onDelete,
}: DynamicDataTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-500 animate-pulse">
        Carregando registros...
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs font-semibold uppercase text-gray-600 border-b border-gray-200">
          <tr>
            {meta.fields.map((field) => (
              <th key={field.name} className="px-6 py-3">
                {field.label}
              </th>
            ))}
            <th className="px-6 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={meta.fields.length + 1}
                className="px-6 py-8 text-center text-gray-400"
              >
                Nenhum registro encontrado.
              </td>
            </tr>
          ) : (
            data.map((record, idx) => (
              <tr key={record[meta.primaryKey] || idx} className="hover:bg-gray-50 transition">
                {meta.fields.map((field) => (
                  <td key={field.name} className="px-6 py-4 text-gray-700">
                    {field.type === 'boolean'
                      ? record[field.name]
                        ? 'Sim'
                        : 'Não'
                      : field.type === 'date' && record[field.name]
                      ? new Date(record[field.name]).toLocaleDateString('pt-BR')
                      : String(record[field.name] ?? '-')}
                  </td>
                ))}
                <td className="px-6 py-4 text-right space-x-2">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(record)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-800"
                    >
                      Editar
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(record)}
                      className="text-xs font-medium text-red-600 hover:text-red-800"
                    >
                      Excluir
                    </button>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
