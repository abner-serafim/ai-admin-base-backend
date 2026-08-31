'use client';

import React, { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { EntityMeta } from '@shared/contracts';
import { AdminService } from '@/services/admin/admin.service';
import { FieldRenderer } from '@/components/dynamic-admin/fields/field-renderer';
import { Database, AlertCircle, ArrowLeft, Edit3 } from 'lucide-react';
import Link from 'next/link';

export default function ViewEntityRecordPage({
  params,
}: {
  params: Promise<{ entity: string; id: string }>;
}) {
  const { entity, id } = use(params);

  // Fetch Entity Metadata
  const {
    data: meta,
    isLoading: isMetaLoading,
    error: metaError,
  } = useQuery<EntityMeta>({
    queryKey: ['admin-meta', entity],
    queryFn: () => AdminService.getMetadata(entity),
  });

  // Fetch Entity Record Data
  const {
    data: record,
    isLoading: isRecordLoading,
    error: recordError,
  } = useQuery({
    queryKey: ['admin-record', entity, id],
    queryFn: () => AdminService.getRecordById<any>(entity, id),
    enabled: !!meta,
  });

  if (isMetaLoading || isRecordLoading) {
    return (
      <div className="p-12 text-center text-slate-500 flex items-center justify-center space-x-2">
        <Database className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Carregando detalhes do registro...</span>
      </div>
    );
  }

  if (metaError || !meta || recordError || !record) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center bg-red-50 border border-red-200 rounded-2xl text-red-700 space-y-4">
        <div className="flex justify-center text-red-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="font-bold text-lg">Registro não encontrado</h2>
        <p className="text-sm text-red-600">
          Não foi possível localizar o registro <strong>#{id}</strong> para a entidade <strong>{entity}</strong>.
        </p>
        <Link
          href={`/admin/${entity}`}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Listagem</span>
        </Link>
      </div>
    );
  }

  // Filter viewable fields
  const viewableFields = meta.fields.filter((f) => f.viewable !== false);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link
            href={`/admin/${entity}`}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Visualizar {meta.title} #{id}
            </h1>
            <p className="text-xs text-slate-500">
              Detalhes cadastrais e dados relacionais
            </p>
          </div>
        </div>

        <Link
          href={`/admin/${entity}/${id}/edit`}
          className="inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/30 transition cursor-pointer"
        >
          <Edit3 className="w-4 h-4" />
          <span>Editar Registro</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {viewableFields.map((field) => (
            <div key={field.name} className={field.type === 'array' ? 'md:col-span-2' : ''}>
              <FieldRenderer
                field={field}
                value={record[field.name]}
                mode="view"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
