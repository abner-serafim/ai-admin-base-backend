import { Injectable } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { AdminSessionService } from '../services/admin-session.service';

@Injectable()
export class AdminSessionDeleteUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly sessionService: AdminSessionService,
  ) {}

  async execute(resource: string, sessionId: string) {
    this.registry.getEntity(resource);
    const cleared = await this.sessionService.deleteSession(resource, sessionId);
    return { sessionId, cleared };
  }
}
