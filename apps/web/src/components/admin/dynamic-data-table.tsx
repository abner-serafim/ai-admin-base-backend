'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { EntityMeta } from '@shared/contracts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleRowSelection, RootState } from '@/store';
import { FieldRenderer } from '@/components/dynamic-admin/fields/field-renderer';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DynamicDataTableProps {
  meta: EntityMeta;
  data: any[];
  isLoading?: boolean;
  onDelete?: (record: any) => void;
}

export function DynamicDataTable({
  meta,
  data,
  isLoading,
  onDelete,
}: DynamicDataTableProps) {
  const dispatch = useAppDispatch();
  const selectedRowIds = useAppSelector(
    (state: RootState) => state.adminTable.selectedRowIds[meta.route] || []
  );

  const [deletingRecord, setDeletingRecord] = useState<any | null>(null);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-400 animate-pulse font-medium text-sm">
        Carregando registros de {meta.title.toLowerCase()}...
      </div>
    );
  }

  // Filter listable fields
  const listableFields = meta.fields.filter((f) => f.listable !== false);

  return (
    <>
      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="w-10 px-4 py-3.5 text-center">
                <span className="sr-only">Seleção</span>
              </th>
              {listableFields.map((field) => (
                <th key={field.name} className="px-6 py-3.5 whitespace-nowrap">
                  {field.label}
                </th>
              ))}
              <th className="px-6 py-3.5 text-right whitespace-nowrap">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={listableFields.length + 2}
                  className="px-6 py-12 text-center text-slate-400 font-normal"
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
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>
                    {listableFields.map((field) => (
                      <td key={field.name} className="px-6 py-4 text-slate-700 whitespace-nowrap">
                        <FieldRenderer
                          field={field}
                          value={record[field.name]}
                          mode="list"
                        />
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1">
                        {/* Visualizar */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                              asChild
                            >
                              <Link href={`/admin/${meta.route}/${rowId}`}>
                                <Eye className="w-4 h-4" />
                                <span className="sr-only">Visualizar</span>
                              </Link>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Visualizar registro</p>
                          </TooltipContent>
                        </Tooltip>

                        {/* Editar */}
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition"
                              asChild
                            >
                              <Link href={`/admin/${meta.route}/${rowId}/edit`}>
                                <Pencil className="w-4 h-4" />
                                <span className="sr-only">Editar</span>
                              </Link>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Editar registro</p>
                          </TooltipContent>
                        </Tooltip>

                        {/* Excluir */}
                        {onDelete && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setDeletingRecord(record)}
                                className="text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span className="sr-only">Excluir</span>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Excluir registro</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={Boolean(deletingRecord)}
        onOpenChange={(open) => {
          if (!open) setDeletingRecord(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o registro{' '}
              <strong className="text-slate-900 font-semibold">
                #{deletingRecord ? deletingRecord[meta.primaryKey] : ''}
              </strong>
              ? Esta ação removerá os dados conforme as políticas de retenção.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingRecord && onDelete) {
                  onDelete(deletingRecord);
                }
                setDeletingRecord(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
