import { Injectable, BadRequestException } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { AdminSessionService } from '../services/admin-session.service';
import { SaveSessionDto, SaveSessionSchema } from '../interfaces/admin-session.interface';

@Injectable()
export class AdminSessionSaveUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly sessionService: AdminSessionService,
  ) {}

  async execute(resource: string, payload: SaveSessionDto) {
    const entity = this.registry.getEntity(resource);

    const parseResult = SaveSessionSchema.safeParse(payload);
    if (!parseResult.success) {
      throw new BadRequestException({
        error: 'Bad Request',
        message: 'Dados de sessão inválidos',
        details: parseResult.error.issues.map((i) => ({ field: i.path.join('.'), issue: i.message })),
      });
    }

    const { session, ...state } = parseResult.data;

    // Filter out invalid filter fields not present in entity metadata
    if (state.filter && typeof state.filter === 'object') {
      const validFilter: Record<string, any> = {};
      for (const [key, val] of Object.entries(state.filter)) {
        const fieldMeta = entity.fields.find((f) => f.name === key && f.filterable !== false);
        if (fieldMeta && val !== undefined && val !== null) {
          validFilter[key] = val;
        }
      }
      state.filter = validFilter;
    }

    return this.sessionService.saveSession(resource, session, state);
  }
}
