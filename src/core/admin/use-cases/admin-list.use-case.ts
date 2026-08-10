import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { GenericAdminRepository } from '../repositories/generic-admin.repository';
import { AdminSessionService } from '../services/admin-session.service';
import { AdminQueryParams } from '../interfaces/admin-entity.interface';

@Injectable()
export class AdminListUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly repository: GenericAdminRepository,
    private readonly sessionService: AdminSessionService,
  ) {}

  async execute(resource: string, params: AdminQueryParams) {
    const entity = this.registry.getEntity(resource);
    let queryParams = { ...params };

    if (params.session && params.session.trim() !== '') {
      const storedSession = await this.sessionService.getSession(resource, params.session);

      if (storedSession) {
        // Merge stored session state with incoming parameters
        queryParams = {
          page: params.page ?? storedSession.page ?? 1,
          limit: params.limit ?? storedSession.limit ?? 10,
          sortBy: params.sortBy ?? storedSession.sortBy,
          sortOrder: params.sortOrder ?? storedSession.sortOrder,
          search: params.search ?? storedSession.search,
          filter: {
            ...(storedSession.filter || {}),
            ...(params.filter || {}),
          },
          session: params.session,
        };
      }

      // Re-save merged session state to Redis with 24h TTL
      await this.sessionService.saveSession(resource, params.session, {
        page: queryParams.page,
        limit: queryParams.limit,
        sortBy: queryParams.sortBy,
        sortOrder: queryParams.sortOrder,
        search: queryParams.search,
        filter: queryParams.filter,
      });
    }

    return this.repository.findMany(entity, queryParams);
  }
}
