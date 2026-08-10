import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { GenericAdminRepository } from '../repositories/generic-admin.repository';
import { AdminQueryParams } from '../interfaces/admin-entity.interface';

@Injectable()
export class AdminListUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly repository: GenericAdminRepository,
  ) {}

  async execute(resource: string, params: AdminQueryParams) {
    const entity = this.registry.getEntity(resource);
    return this.repository.findMany(entity, params);
  }
}
