import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { GenericAdminRepository } from '../repositories/generic-admin.repository';

@Injectable()
export class AdminDeleteUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly repository: GenericAdminRepository,
  ) {}

  async execute(resource: string, id: string | number, userId?: number) {
    const entity = this.registry.getEntity(resource);
    return this.repository.delete(entity, id, userId);
  }
}
