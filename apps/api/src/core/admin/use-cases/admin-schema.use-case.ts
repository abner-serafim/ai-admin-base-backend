import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';

@Injectable()
export class AdminSchemaUseCase {
  constructor(private readonly registry: AdminRegistryService) {}

  async execute(resource: string) {
    const entity = this.registry.getEntity(resource);
    const primaryKeyField = entity.fields.find((f) => f.primaryKey);

    return {
      route: entity.resource,
      resource: entity.resource,
      modelName: entity.modelName,
      title: entity.title,
      primaryKey: primaryKeyField ? primaryKeyField.name : 'id',
      permissionPrefix: entity.permissionPrefix,
      deleteMode: entity.deleteMode || 'soft',
      fields: entity.fields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        uiComponent: f.uiComponent || (f.type === 'number' ? 'number' : f.type === 'boolean' ? 'inativo-checkbox' : f.type === 'date' ? 'date' : 'text'),
        primaryKey: f.primaryKey || false,
        required: f.required !== false,
        sortable: f.sortable !== false,
        filterable: f.filterable !== false,
        filterOperator: f.filterOperator || (f.type === 'string' ? 'contains' : 'equals'),
        searchable: f.searchable || false,
        listable: f.listable !== undefined ? f.listable : !f.hiddenInList,
        viewable: f.viewable !== undefined ? f.viewable : !f.hiddenInList,
        creatable: f.creatable !== undefined ? f.creatable : !f.readOnly && !f.hiddenInForm,
        editable: f.editable !== undefined ? f.editable : !f.readOnly && !f.hiddenInForm,
        relation: f.relation,
        enumOptions: f.enumOptions,
      })),
    };
  }
}
