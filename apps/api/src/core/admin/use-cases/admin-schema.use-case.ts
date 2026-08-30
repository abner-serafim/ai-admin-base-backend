import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';

@Injectable()
export class AdminSchemaUseCase {
  constructor(private readonly registry: AdminRegistryService) {}

  async execute(resource: string) {
    const entity = this.registry.getEntity(resource);

    // Strip internal/private props for frontend metadata payload
    return {
      resource: entity.resource,
      title: entity.title,
      permissionPrefix: entity.permissionPrefix,
      deleteMode: entity.deleteMode || 'soft',
      fields: entity.fields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        primaryKey: f.primaryKey || false,
        required: f.required !== false,
        sortable: f.sortable !== false,
        filterable: f.filterable !== false,
        filterOperator: f.filterOperator || (f.type === 'string' ? 'contains' : 'equals'),
        searchable: f.searchable || false,
        hiddenInList: f.hiddenInList || false,
        hiddenInForm: f.hiddenInForm || false,
        readOnly: f.readOnly || false,
        enumOptions: f.enumOptions || undefined,
      })),
    };
  }
}
