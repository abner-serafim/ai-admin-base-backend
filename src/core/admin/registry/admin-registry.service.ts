import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminEntityDefinition } from '../interfaces/admin-entity.interface';

@Injectable()
export class AdminRegistryService {
  private readonly entities = new Map<string, AdminEntityDefinition>();

  register(definition: AdminEntityDefinition): void {
    const resource = definition.resource.toLowerCase();
    this.entities.set(resource, {
      ...definition,
      resource,
      deleteMode: definition.deleteMode ?? 'soft',
    });
  }

  registerMany(definitions: AdminEntityDefinition[]): void {
    definitions.forEach((def) => this.register(def));
  }

  getEntity(resource: string): AdminEntityDefinition {
    const entity = this.entities.get(resource.toLowerCase());
    if (!entity) {
      throw new NotFoundException(`Entidade de administração '${resource}' não foi encontrada.`);
    }
    return entity;
  }

  hasEntity(resource: string): boolean {
    return this.entities.has(resource.toLowerCase());
  }

  getAllEntities(): AdminEntityDefinition[] {
    return Array.from(this.entities.values());
  }
}
