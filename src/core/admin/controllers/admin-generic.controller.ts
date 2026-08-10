import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { AdminRegistryService } from '../registry/admin-registry.service';
import { AdminListUseCase } from '../use-cases/admin-list.use-case';
import { AdminFindOneUseCase } from '../use-cases/admin-find-one.use-case';
import { AdminCreateUseCase } from '../use-cases/admin-create.use-case';
import { AdminUpdateUseCase } from '../use-cases/admin-update.use-case';
import { AdminDeleteUseCase } from '../use-cases/admin-delete.use-case';
import { AdminSchemaUseCase } from '../use-cases/admin-schema.use-case';
import { AdminSessionSaveUseCase } from '../use-cases/admin-session-save.use-case';
import { AdminSessionGetUseCase } from '../use-cases/admin-session-get.use-case';
import { AdminSessionDeleteUseCase } from '../use-cases/admin-session-delete.use-case';
import { AdminQueryParams } from '../interfaces/admin-entity.interface';
import { RbacGuard } from '@core/security/rbac.guard';
import { JwtAuthGuard } from '@core/security/jwt-auth.guard';
import { RedisService } from '@core/redis/redis.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RbacGuard)
export class AdminGenericController {
  constructor(
    private readonly registry: AdminRegistryService,
    private readonly listUseCase: AdminListUseCase,
    private readonly findOneUseCase: AdminFindOneUseCase,
    private readonly createUseCase: AdminCreateUseCase,
    private readonly updateUseCase: AdminUpdateUseCase,
    private readonly deleteUseCase: AdminDeleteUseCase,
    private readonly schemaUseCase: AdminSchemaUseCase,
    private readonly sessionSaveUseCase: AdminSessionSaveUseCase,
    private readonly sessionGetUseCase: AdminSessionGetUseCase,
    private readonly sessionDeleteUseCase: AdminSessionDeleteUseCase,
    private readonly redisService: RedisService,
  ) {}

  private async checkPermission(request: FastifyRequest, resource: string, action: string) {
    const user = (request as any).user;
    if (!user || (!user.userId && !user.sub)) {
      throw new ForbiddenException('Acesso negado: Usuário não autenticado');
    }

    const userId = user.userId || user.sub;
    const entity = this.registry.getEntity(resource);
    const requiredPermission = `${entity.permissionPrefix}:${action}`;

    const hasPerm = await this.redisService.hasPermission(userId, requiredPermission);
    if (!hasPerm) {
      throw new ForbiddenException(
        `Acesso negado: Permissão insuficiente (${requiredPermission})`,
      );
    }
  }

  @Get(':resource/schema')
  async getSchema(@Param('resource') resource: string, @Req() req: FastifyRequest) {
    await this.checkPermission(req, resource, 'view');
    const data = await this.schemaUseCase.execute(resource);
    return {
      message: 'Metadados da entidade obtidos com sucesso',
      data,
    };
  }

  @Post(':resource/session')
  @HttpCode(HttpStatus.OK)
  async saveSession(
    @Param('resource') resource: string,
    @Body() body: Record<string, any>,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'list');
    const data = await this.sessionSaveUseCase.execute(resource, body as any);
    return {
      message: 'Filtros da sessão salvos com sucesso',
      data,
    };
  }

  @Get(':resource/session')
  async getSession(
    @Param('resource') resource: string,
    @Query('session') session: string,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'list');
    const data = await this.sessionGetUseCase.execute(resource, session);
    return {
      message: 'Estado da sessão obtido com sucesso',
      data,
    };
  }

  @Delete(':resource/session')
  async deleteSession(
    @Param('resource') resource: string,
    @Query('session') session: string,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'list');
    const data = await this.sessionDeleteUseCase.execute(resource, session);
    return {
      message: 'Sessão de filtros removida com sucesso',
      data,
    };
  }

  @Get(':resource')
  async list(
    @Param('resource') resource: string,
    @Query() query: Record<string, any>,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'list');

    const params: AdminQueryParams = {
      page: query.page ? Number(query.page) : undefined,
      limit: query.limit ? Number(query.limit) : undefined,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder as 'asc' | 'desc',
      search: query.search,
      filter: query.filter || this.extractFiltersFromQuery(query),
      session: query.session,
    };

    const result = await this.listUseCase.execute(resource, params);
    return {
      message: `Listagem de '${resource}' realizada com sucesso`,
      data: result.data,
      meta: result.meta,
    };
  }

  @Get(':resource/:id')
  async findOne(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'view');
    const data = await this.findOneUseCase.execute(resource, id);
    return {
      message: `Detalhes do registro obtidos com sucesso`,
      data,
    };
  }

  @Post(':resource')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('resource') resource: string,
    @Body() body: Record<string, any>,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'create');
    const userId = (req as any).user?.userId || (req as any).user?.sub;
    const data = await this.createUseCase.execute(resource, body, userId);
    return {
      message: 'Registro criado com sucesso',
      data,
    };
  }

  @Patch(':resource/:id')
  async update(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Body() body: Record<string, any>,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'update');
    const userId = (req as any).user?.userId || (req as any).user?.sub;
    const data = await this.updateUseCase.execute(resource, id, body, userId);
    return {
      message: 'Registro atualizado com sucesso',
      data,
    };
  }

  @Delete(':resource/:id')
  async delete(
    @Param('resource') resource: string,
    @Param('id') id: string,
    @Req() req: FastifyRequest,
  ) {
    await this.checkPermission(req, resource, 'delete');
    const userId = (req as any).user?.userId || (req as any).user?.sub;
    const data = await this.deleteUseCase.execute(resource, id, userId);
    return {
      message: 'Registro excluído com sucesso',
      data,
    };
  }

  private extractFiltersFromQuery(query: Record<string, any>): Record<string, any> {
    const filters: Record<string, any> = {};
    const excludedKeys = new Set(['page', 'limit', 'sortBy', 'sortOrder', 'search', 'filter', 'session']);

    for (const [key, val] of Object.entries(query)) {
      if (key.startsWith('filter[')) {
        const fieldName = key.substring(7, key.length - 1);
        filters[fieldName] = val;
      } else if (!excludedKeys.has(key)) {
        filters[key] = val;
      }
    }
    return filters;
  }
}
