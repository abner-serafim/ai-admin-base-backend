import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { RedisService } from '@core/redis/redis.service';

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly redisService: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || (!user.userId && !user.sub)) {
      throw new ForbiddenException(
        'Acesso negado: Usuário não autenticado ou identificador ausente',
      );
    }

    const userId = user.userId || user.sub;

    for (const permission of requiredPermissions) {
      const hasPerm = await this.redisService.hasPermission(userId, permission);
      if (!hasPerm) {
        throw new ForbiddenException(
          `Acesso negado: Permissão insuficiente (${permission})`,
        );
      }
    }

    return true;
  }
}
