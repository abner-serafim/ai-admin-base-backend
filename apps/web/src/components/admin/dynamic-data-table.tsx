'use client';

import React from 'react';
import { EntityMeta } from '@shared/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleRowSelection, RootState } from '@/store';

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
  const dispatch = useAppDispatch();
  const selectedRowIds = useAppSelector(
    (state: RootState) => state.adminTable.selectedRowIds[meta.route] || []
  );

  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-500 animate-pulse">
        Carregando registros...
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600 border-b border-slate-200">
          <tr>
            <th className="w-10 px-4 py-3 text-center">
              <span className="sr-only">Seleção</span>
            </th>
            {meta.fields.map((field) => (
              <th key={field.name} className="px-6 py-3">
                {field.label}
              </th>
            ))}
            <th className="px-6 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={meta.fields.length + 2}
                className="px-6 py-8 text-center text-slate-400"
              >
                Nenhum registro encontrado.
              </td>
            </tr>
          ) : (
            data.map((record, idx) => {
              const rowId = record[meta.primaryKey] || idx;
              const isSelected = selectedRowIds.includes(rowId);

              return (
                <tr
                  key={rowId}
                  className={`hover:bg-slate-50/80 transition ${
                    isSelected ? 'bg-indigo-50/50' : ''
                  }`}
                >
                  <td className="w-10 px-4 py-4 text-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        dispatch(
                          toggleRowSelection({
                            entity: meta.route,
                            id: rowId,
                          })
                        )
                      }
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </td>
                  {meta.fields.map((field) => (
                    <td key={field.name} className="px-6 py-4 text-slate-700 font-normal">
                      {field.type === 'boolean'
                        ? record[field.name]
                          ? 'Sim'
                          : 'Não'
                        : field.type === 'date' && record[field.name]
                        ? new Date(record[field.name]).toLocaleDateString('pt-BR')
                        : String(record[field.name] ?? '-')}
                    </td>
                  ))}
                  <td className="px-6 py-4 text-right space-x-3">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(record)}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition cursor-pointer"
                      >
                        Editar
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(record)}
                        className="text-xs font-semibold text-red-600 hover:text-red-800 transition cursor-pointer"
                      >
                        Excluir
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
