import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { RedisService } from '@core/redis/redis.service';
import { HasherService } from '@core/security/hasher.service';
import { AdminEntityDefinition, AdminQueryParams } from '../interfaces/admin-entity.interface';

@Injectable()
export class GenericAdminRepository {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly hasherService: HasherService,
  ) {}

  private getReadDelegate(modelName: string): any {
    const delegate = (this.prismaService.readClient as any)[modelName];
    if (!delegate) {
      throw new NotFoundException(`Modelo Prisma '${modelName}' não foi encontrado no cliente de leitura.`);
    }
    return delegate;
  }

  private getWriteDelegate(modelName: string): any {
    const delegate = (this.prismaService.writeClient as any)[modelName];
    if (!delegate) {
      throw new NotFoundException(`Modelo Prisma '${modelName}' não foi encontrado no cliente de escrita.`);
    }
    return delegate;
  }

  async findMany(entity: AdminEntityDefinition, params: AdminQueryParams) {
    const delegate = this.getReadDelegate(entity.modelName);

    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: Record<string, any> = {};

    // Soft delete filter
    if (entity.deleteMode === 'soft') {
      where['deletadoEm'] = null;
    }

    // Column Filters
    if (params.filter && typeof params.filter === 'object') {
      for (const [key, value] of Object.entries(params.filter)) {
        const fieldMeta = entity.fields.find((f) => f.name === key && f.filterable !== false);
        if (fieldMeta && value !== undefined && value !== null && value !== '') {
          const operator = fieldMeta.filterOperator || (fieldMeta.type === 'string' ? 'contains' : 'equals');
          if (operator === 'contains') {
            where[key] = { contains: String(value) };
          } else if (operator === 'startsWith') {
            where[key] = { startsWith: String(value) };
          } else if (operator === 'endsWith') {
            where[key] = { endsWith: String(value) };
          } else if (operator === 'gte') {
            where[key] = { gte: isNaN(Number(value)) ? value : Number(value) };
          } else if (operator === 'lte') {
            where[key] = { lte: isNaN(Number(value)) ? value : Number(value) };
          } else if (operator === 'in') {
            const arrValues = Array.isArray(value) ? value : String(value).split(',');
            where[key] = { in: arrValues };
          } else {
            where[key] = isNaN(Number(value)) || fieldMeta.type !== 'number' ? value : Number(value);
          }
        }
      }
    }

    // Global Search
    if (params.search && params.search.trim() !== '') {
      const searchableFields = entity.fields.filter((f) => f.searchable);
      if (searchableFields.length > 0) {
        where['OR'] = searchableFields.map((f) => ({
          [f.name]: { contains: params.search },
        }));
      }
    }

    // Order By
    let orderBy: Record<string, 'asc' | 'desc'> | undefined = undefined;
    if (params.sortBy) {
      const fieldMeta = entity.fields.find((f) => f.name === params.sortBy && f.sortable !== false);
      if (fieldMeta) {
        orderBy = { [params.sortBy]: params.sortOrder === 'asc' ? 'asc' : 'desc' };
      }
    }
    if (!orderBy) {
      const pk = entity.fields.find((f) => f.primaryKey)?.name || 'id';
      orderBy = { [pk]: 'desc' };
    }

    const includeOptions = entity.resource === 'usuarios' ? { perfis: { include: { perfil: true } } } : undefined;

    const [data, total] = await Promise.all([
      delegate.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: includeOptions,
      }),
      delegate.count({ where }),
    ]);

    const sanitizedData = data.map((item: any) => this.sanitizeOutput(item, entity));
    const totalPages = Math.ceil(total / limit);

    return {
      data: sanitizedData,
      meta: {
        page,
        limit,
        total,
        totalPages,
        sortBy: params.sortBy || Object.keys(orderBy)[0],
        sortOrder: params.sortOrder || 'desc',
      },
    };
  }

  async findById(entity: AdminEntityDefinition, id: string | number) {
    const delegate = this.getReadDelegate(entity.modelName);
    const pkName = entity.fields.find((f) => f.primaryKey)?.name || 'id';
    const pkType = entity.fields.find((f) => f.primaryKey)?.type || 'number';

    const parsedId = pkType === 'number' ? Number(id) : id;

    const where: Record<string, any> = { [pkName]: parsedId };
    if (entity.deleteMode === 'soft') {
      where['deletadoEm'] = null;
    }

    const includeOptions = entity.resource === 'usuarios' ? { perfis: { include: { perfil: true } } } : undefined;

    const record = await delegate.findFirst({ where, include: includeOptions });
    if (!record) {
      throw new NotFoundException(`Registro #${id} da entidade '${entity.title}' não foi encontrado.`);
    }

    return this.sanitizeOutput(record, entity);
  }

  async create(entity: AdminEntityDefinition, data: Record<string, any>, userId?: number) {
    const delegate = this.getWriteDelegate(entity.modelName);

    const payload = { ...data };
    let perfilIds: number[] | undefined = undefined;

    if (entity.resource === 'usuarios') {
      if (Array.isArray(payload.perfis)) {
        perfilIds = payload.perfis.map((p: any) => Number(p));
        delete payload.perfis;
      }
      if (payload.senha) {
        payload.senha = await this.hasherService.hash(payload.senha);
      }
    }

    if (userId && entity.fields.some((f) => f.name === 'criadoPor')) {
      payload.criadoPor = userId;
    }

    const createdRecord = await delegate.create({
      data: payload,
    });

    // Handle UsuarioPerfil junction table syncing
    if (entity.resource === 'usuarios' && perfilIds) {
      await this.syncUsuarioPerfil(createdRecord.id, perfilIds);
    }

    return this.findById(entity, createdRecord.id);
  }

  async update(entity: AdminEntityDefinition, id: string | number, data: Record<string, any>, userId?: number) {
    const delegate = this.getWriteDelegate(entity.modelName);
    const pkName = entity.fields.find((f) => f.primaryKey)?.name || 'id';
    const pkType = entity.fields.find((f) => f.primaryKey)?.type || 'number';
    const parsedId = pkType === 'number' ? Number(id) : id;

    await this.findById(entity, id);

    const payload = { ...data };
    let perfilIds: number[] | undefined = undefined;

    if (entity.resource === 'usuarios') {
      if (Array.isArray(payload.perfis)) {
        perfilIds = payload.perfis.map((p: any) => Number(p));
        delete payload.perfis;
      }
      if (payload.senha) {
        payload.senha = await this.hasherService.hash(payload.senha);
      }
    }

    if (userId && entity.fields.some((f) => f.name === 'editadoPor')) {
      payload.editadoPor = userId;
    }
    if (entity.fields.some((f) => f.name === 'editadoEm')) {
      payload.editadoEm = new Date();
    }

    const updatedRecord = await delegate.update({
      where: { [pkName]: parsedId },
      data: payload,
    });

    // Sync UsuarioPerfil if perfis array is provided
    if (entity.resource === 'usuarios' && perfilIds !== undefined) {
      await this.syncUsuarioPerfil(updatedRecord.id, perfilIds);
    }

    // If Perfil permissions updated, refresh permissions for all associated users
    if (entity.resource === 'perfis') {
      await this.syncUsersPermissionsForPerfil(updatedRecord.id);
    }

    return this.findById(entity, updatedRecord.id);
  }

  async delete(entity: AdminEntityDefinition, id: string | number, userId?: number) {
    const delegate = this.getWriteDelegate(entity.modelName);
    const pkName = entity.fields.find((f) => f.primaryKey)?.name || 'id';
    const pkType = entity.fields.find((f) => f.primaryKey)?.type || 'number';
    const parsedId = pkType === 'number' ? Number(id) : id;

    await this.findById(entity, id);

    if (entity.deleteMode === 'soft') {
      const updatePayload: Record<string, any> = {
        deletadoEm: new Date(),
      };
      if (entity.fields.some((f) => f.name === 'inativo')) {
        updatePayload.inativo = true;
      }
      if (userId && entity.fields.some((f) => f.name === 'deletadoPor')) {
        updatePayload.deletadoPor = userId;
      }

      await delegate.update({
        where: { [pkName]: parsedId },
        data: updatePayload,
      });

      return { id: parsedId, deleted: true, mode: 'soft' };
    } else {
      await delegate.delete({
        where: { [pkName]: parsedId },
      });
      return { id: parsedId, deleted: true, mode: 'hard' };
    }
  }

  private async syncUsuarioPerfil(usuarioId: number, perfilIds: number[]): Promise<void> {
    await this.prismaService.writeClient.$transaction(async (tx) => {
      await tx.usuarioPerfil.deleteMany({
        where: { usuarioId },
      });

      if (perfilIds.length > 0) {
        await tx.usuarioPerfil.createMany({
          data: perfilIds.map((perfilId) => ({
            usuarioId,
            perfilId,
          })),
        });
      }
    });

    // Refresh Redis permissions for this user
    await this.syncUserPermissions(usuarioId);
  }

  private async syncUserPermissions(usuarioId: number): Promise<void> {
    const userWithPerfil = await this.prismaService.readClient.usuario.findUnique({
      where: { id: usuarioId },
      include: {
        perfis: {
          include: { perfil: true },
        },
      },
    });

    if (!userWithPerfil) return;

    const permissionsSet = new Set<string>();
    for (const up of userWithPerfil.perfis) {
      if (up.perfil && up.perfil.permissoes && Array.isArray(up.perfil.permissoes)) {
        for (const perm of up.perfil.permissoes) {
          if (typeof perm === 'string') {
            permissionsSet.add(perm);
          }
        }
      }
    }

    await this.redisService.setPermissions(usuarioId, Array.from(permissionsSet));
  }

  private async syncUsersPermissionsForPerfil(perfilId: number): Promise<void> {
    const userPerfils = await this.prismaService.readClient.usuarioPerfil.findMany({
      where: { perfilId },
      select: { usuarioId: true },
    });

    for (const up of userPerfils) {
      await this.syncUserPermissions(up.usuarioId);
    }
  }

  private sanitizeOutput(record: any, entity: AdminEntityDefinition): any {
    if (!record) return record;
    const sanitized = { ...record };

    // Strip sensitive fields like password from responses
    if (sanitized.senha) {
      delete sanitized.senha;
    }

    // Flatten perfis if included
    if (Array.isArray(sanitized.perfis)) {
      sanitized.perfis = sanitized.perfis.map((up: any) => ({
        id: up.perfilId || up.perfil?.id,
        nome: up.perfil?.nome,
      }));
    }

    return sanitized;
  }
}
