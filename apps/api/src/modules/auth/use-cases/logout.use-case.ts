import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { RedisService } from '@core/redis/redis.service';

@Injectable()
export class LogoutUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async execute(userId: number) {
    // Deactivate user sessions
    await this.prisma.writeClient.usuarioSession.updateMany({
      where: { usuarioId: userId, ativo: true },
      data: { ativo: false },
    });

    // Clear Redis permission cache
    await this.redis.clearPermissions(userId);

    return { loggedOut: true };
  }
}
