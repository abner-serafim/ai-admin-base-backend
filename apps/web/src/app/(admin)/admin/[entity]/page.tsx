'use client';

import React, { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { EntityMeta, ApiSuccessResponse } from '@shared/contracts';
import { DynamicDataTable } from '@/components/admin/dynamic-data-table';
import { DynamicForm } from '@/components/admin/dynamic-form';

export default function DynamicEntityAdminPage({
  params,
}: {
  params: Promise<{ entity: string }>;
}) {
  const { entity } = use(params);
  const queryClient = useQueryClient();
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);

  // Fetch Entity Metadata
  const { data: metaResponse, isLoading: isMetaLoading, error: metaError } = useQuery<ApiSuccessResponse<EntityMeta>>({
    queryKey: ['admin-meta', entity],
    queryFn: async () => {
      const res = await fetch(`/api/proxy/admin/${entity}/meta`);
      if (!res.ok) throw new Error('Não foi possível carregar os metadados da entidade');
      return res.json();
    },
  });

  // Fetch Entity Records
  const { data: recordsResponse, isLoading: isRecordsLoading } = useQuery<ApiSuccessResponse<any[]>>({
    queryKey: ['admin-records', entity],
    queryFn: async () => {
      const res = await fetch(`/api/proxy/admin/${entity}`);
      if (!res.ok) throw new Error('Não foi possível carregar os registros');
      return res.json();
    },
    enabled: !!metaResponse?.data,
  });

  // Save / Update Mutation
  const saveMutation = useMutation({
    mutationFn: async (formData: Record<string, any>) => {
      const isEdit = !!editingRecord;
      const primaryKey = metaResponse?.data.primaryKey || 'id';
      const url = isEdit
        ? `/api/proxy/admin/${entity}/${editingRecord[primaryKey]}`
        : `/api/proxy/admin/${entity}`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Falha ao salvar o registro');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-records', entity] });
      setShowForm(false);
      setEditingRecord(null);
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (record: any) => {
      const primaryKey = metaResponse?.data.primaryKey || 'id';
      const url = `/api/proxy/admin/${entity}/${record[primaryKey]}`;
      const res = await fetch(url, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover o registro');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-records', entity] });
    },
  });

  if (isMetaLoading) {
    return <div className="p-8 text-center text-gray-500">Carregando metadados...</div>;
  }

  if (metaError || !metaResponse?.data) {
    return (
      <div className="p-8 text-center text-red-500">
        Entidade <strong>{entity}</strong> não encontrada ou não configurada para administração.
      </div>
    );
  }

  const meta = metaResponse.data;
  const records = recordsResponse?.data || [];

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{meta.title}</h1>
          <p className="text-sm text-gray-500">Módulo administrativo dinâmico</p>
        </div>
        {!showForm && (
          <button
            onClick={() => {
              setEditingRecord(null);
              setShowForm(true);
            }}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 shadow-sm"
          >
            Novo Registro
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
