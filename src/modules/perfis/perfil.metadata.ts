import { AdminEntityDefinition } from '@core/admin/interfaces/admin-entity.interface';

export const PerfilAdminMetadata: AdminEntityDefinition = {
  resource: 'perfis',
  modelName: 'perfil',
  title: 'Gestão de Perfis de Acesso',
  permissionPrefix: 'PERFIL',
  deleteMode: 'soft',
  fields: [
    {
      name: 'id',
      label: 'ID do Perfil',
      type: 'number',
      primaryKey: true,
      readOnly: true,
      sortable: true,
      filterable: true,
    },
    {
      name: 'nome',
      label: 'Nome do Perfil',
      type: 'string',
      required: true,
      sortable: true,
      searchable: true,
      filterable: true,
    },
    {
      name: 'permissoes',
      label: 'Permissões do Perfil',
      type: 'json',
      required: true,
    },
    {
      name: 'criadoEm',
      label: 'Data de Criação',
      type: 'date',
      readOnly: true,
      sortable: true,
    },
  ],
};
