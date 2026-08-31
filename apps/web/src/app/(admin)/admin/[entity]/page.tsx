'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EntityMeta } from '@shared/contracts';
import { AdminService } from '@/services/admin/admin.service';
import { DynamicDataTable } from '@/components/admin/dynamic-data-table';
import { DynamicForm } from '@/components/admin/dynamic-form';
import { Plus, Database, AlertCircle } from 'lucide-react';

export default function DynamicEntityAdminPage({
  params,
}: {
  params: Promise<{ entity: string }>;
}) {
  const { entity } = use(params);
  const queryClient = useQueryClient();
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Fetch Entity Metadata via Clean Service
  const {
    data: meta,
    isLoading: isMetaLoading,
    error: metaError,
  } = useQuery<EntityMeta>({
    queryKey: ['admin-meta', entity],
    queryFn: () => AdminService.getMetadata(entity),
  });

  // Fetch Entity Records via Clean Service
  const { data: recordsData, isLoading: isRecordsLoading } = useQuery({
    queryKey: ['admin-records', entity],
    queryFn: () => AdminService.listRecords<any>(entity),
    enabled: !!meta,
  });

  // Save / Update Mutation via Clean Service
  const saveMutation = useMutation({
    mutationFn: async (formData: Record<string, any>) => {
      const isEdit = !!editingRecord;
      const primaryKey = meta?.primaryKey || 'id';

      if (isEdit) {
        return AdminService.updateRecord(entity, editingRecord[primaryKey], formData);
      }
      return AdminService.createRecord(entity, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-records', entity] });
      setShowForm(false);
      setEditingRecord(null);
    },
  });

  // Delete Mutation via Clean Service
  const deleteMutation = useMutation({
    mutationFn: async (record: any) => {
      const primaryKey = meta?.primaryKey || 'id';
      return AdminService.deleteRecord(entity, record[primaryKey]);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-records', entity] });
    },
  });

  if (isMetaLoading) {
    return (
      <div className="p-12 text-center text-slate-500 flex items-center justify-center space-x-2">
        <Database className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Carregando metadados da entidade...</span>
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
          A entidade <strong>{entity}</strong> não foi encontrada ou não está configurada para administração.
        </p>
      </div>
    );
  }

  const records = recordsData?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {meta.title}
          </h1>
          <p className="text-sm text-slate-500">
            Gerenciamento administrativo do modelo <code>{meta.modelName}</code>
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => {
              setEditingRecord(null);
              setShowForm(true);
            }}
            className="inline-flex items-center space-x-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/30 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Registro</span>
          </button>
        )}
      </div>

      {showForm ? (
        <DynamicForm
          meta={meta}
          initialData={editingRecord}
          isLoading={saveMutation.isPending}
          onSubmit={async (data) => {
            await saveMutation.mutateAsync(data);
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingRecord(null);
          }}
        />
      ) : (
        <DynamicDataTable
          meta={meta}
          data={records}
          isLoading={isRecordsLoading}
          onEdit={(record) => {
            setEditingRecord(record);
            setShowForm(true);
          }}
          onDelete={(record) => {
            if (confirm('Deseja realmente excluir este registro?')) {
              deleteMutation.mutate(record);
            }
          }}
        />
      )}
    </div>
  );
}
