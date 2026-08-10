import { Injectable, BadRequestException } from '@nestjs/common';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { GenericAdminRepository } from '../repositories/generic-admin.repository';
import { ZodSchemaBuilder } from '../schemas/zod-schema-builder';

@Injectable()
export class AdminUpdateUseCase {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly repository: GenericAdminRepository,
  ) {}

  async execute(resource: string, id: string | number, data: Record<string, any>, userId?: number) {
    const entity = this.registry.getEntity(resource);
    const schema = ZodSchemaBuilder.buildUpdateSchema(entity);

    const parseResult = schema.safeParse(data);
    if (!parseResult.success) {
      const details = parseResult.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        issue: issue.message,
      }));
      throw new BadRequestException({
        error: 'Bad Request',
        message: `Dados de atualização inválidos para a entidade '${entity.title}'`,
        details,
      });
    }

    return this.repository.update(entity, id, parseResult.data, userId);
  }
}
