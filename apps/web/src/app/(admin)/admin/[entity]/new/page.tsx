'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { EntityMeta } from '@shared/contracts';
import { AdminService } from '@/services/admin/admin.service';
import { DynamicForm } from '@/components/admin/dynamic-form';
import { Database, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewEntityRecordPage({
  params,
}: {
  params: Promise<{ entity: string }>;
}) {
  const { entity } = use(params);
  const router = useRouter();

  // Fetch Entity Metadata
  const {
    data: meta,
    isLoading: isMetaLoading,
    error: metaError,
  } = useQuery<EntityMeta>({
    queryKey: ['admin-meta', entity],
    queryFn: () => AdminService.getMetadata(entity),
  });

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: (formData: Record<string, any>) =>
      AdminService.createRecord(entity, formData),
    onSuccess: () => {
      router.push(`/admin/${entity}`);
      router.refresh();
    },
  });

  if (isMetaLoading) {
    return (
      <div className="p-12 text-center text-slate-500 flex items-center justify-center space-x-2">
        <Database className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Carregando formulário de criação...</span>
      </div>
    );
  }

  if (metaError || !meta) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center bg-red-50 border border-red-200 rounded-2xl text-red-700 space-y-2">
        <div className="flex justify-center text-red-500">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="font-bold text-lg">Módulo não encontrado</h2>
        <p className="text-sm text-red-600">
          A entidade <strong>{entity}</strong> não foi encontrada.
        </p>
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
            Criar {meta.title}
          </h1>
          <p className="text-xs text-slate-500">
            Adicione um novo registro à tabela de {meta.title.toLowerCase()}
          </p>
        </div>
      </div>

      <DynamicForm
        meta={meta}
        isLoading={createMutation.isPending}
        onSubmit={async (formData) => {
          await createMutation.mutateAsync(formData);
        }}
        onCancel={() => router.push(`/admin/${entity}`)}
      />
    </div>
  );
}
