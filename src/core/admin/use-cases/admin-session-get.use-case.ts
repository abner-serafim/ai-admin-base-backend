import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { AdminSessionService } from '../services/admin-session.service';

@Injectable()
export class AdminSessionGetUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly sessionService: AdminSessionService,
  ) {}

  async execute(resource: string, sessionId: string) {
    this.registry.getEntity(resource);

    const sessionState = await this.sessionService.getSession(resource, sessionId);
    if (!sessionState) {
      throw new NotFoundException(`Nenhum estado de sessão foi encontrado para '${sessionId}' no recurso '${resource}'.`);
    }

    return sessionState;
  }
}
