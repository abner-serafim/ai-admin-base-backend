'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EntityMeta } from '@shared/contracts';
import { AdminService } from '@/services/admin/admin.service';
import { DynamicForm } from '@/components/admin/dynamic-form';
import { Database, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditEntityRecordPage({
  params,
}: {
  params: Promise<{ entity: string; id: string }>;
}) {
  const { entity, id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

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

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: (formData: Record<string, any>) =>
      AdminService.updateRecord(entity, id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-records', entity] });
      queryClient.invalidateQueries({ queryKey: ['admin-record', entity, id] });
      router.push(`/admin/${entity}`);
      router.refresh();
    },
  });

  if (isMetaLoading || isRecordLoading) {
    return (
      <div className="p-12 text-center text-slate-500 flex items-center justify-center space-x-2">
        <Database className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Carregando dados para edição...</span>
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Link
          href={`/admin/${entity}`}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Editar {meta.title} #{id}
          </h1>
          <p className="text-xs text-slate-500">
            Atualize as informações do registro existente
          </p>
        </div>
      </div>

      <DynamicForm
        meta={meta}
        initialData={record}
        isLoading={updateMutation.isPending}
        onSubmit={async (formData) => {
          await updateMutation.mutateAsync(formData);
        }}
        onCancel={() => router.push(`/admin/${entity}`)}
      />
    </div>
  );
}
