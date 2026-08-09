import { Injectable } from '@nestjs/common';
import { PrismaService } from '@core/database/prisma.service';
import { RedisService } from '@core/redis/redis.service';

export interface HealthCheckResult {
  status: 'ok' | 'error';
  services: {
    database: { status: 'up' | 'down' };
    redis: { status: 'up' | 'down' };
  };
}

@Injectable()
export class CheckHealthUseCase {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  async execute(): Promise<HealthCheckResult> {
    const [dbHealthy, redisHealthy] = await Promise.all([
      this.prismaService.isHealthy(),
      this.redisService.isHealthy(),
    ]);

    const isAllHealthy = dbHealthy && redisHealthy;

    return {
      status: isAllHealthy ? 'ok' : 'error',
      services: {
        database: { status: dbHealthy ? 'up' : 'down' },
        redis: { status: redisHealthy ? 'up' : 'down' },
      },
    };
  }
}
