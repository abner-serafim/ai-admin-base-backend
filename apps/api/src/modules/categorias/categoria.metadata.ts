import { AdminEntityDefinition } from '@core/admin/interfaces/admin-entity.interface';

export const CategoriaAdminMetadata: AdminEntityDefinition = {
  resource: 'categorias',
  modelName: 'categoria',
  title: 'Gestão de Categorias',
  permissionPrefix: 'CATEGORIAS',
  deleteMode: 'soft',
  fields: [
    {
      name: 'id',
      label: 'Código',
      type: 'number',
      primaryKey: true,
      readOnly: true,
      sortable: true,
      filterable: true,
    },
    {
      name: 'nome',
      label: 'Nome da Categoria',
      type: 'string',
      required: true,
      sortable: true,
      searchable: true,
      filterable: true,
    },
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'string',
      required: false,
      hiddenInList: true,
    },
    {
      name: 'inativo',
      label: 'Status Inativo',
      type: 'boolean',
      required: false,
      filterable: true,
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
