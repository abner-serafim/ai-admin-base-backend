import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CheckHealthUseCase } from './check-health.use-case';
import { PrismaService } from '@core/database/prisma.service';
import { RedisService } from '@core/redis/redis.service';

describe('CheckHealthUseCase', () => {
  let useCase: CheckHealthUseCase;
  let prismaService: PrismaService;
  let redisService: RedisService;

  beforeEach(() => {
    prismaService = {
      isHealthy: vi.fn(),
    } as unknown as PrismaService;

    redisService = {
      isHealthy: vi.fn(),
    } as unknown as RedisService;

    useCase = new CheckHealthUseCase(prismaService, redisService);
  });

  it('should return ok when both DB and Redis are healthy', async () => {
    vi.spyOn(prismaService, 'isHealthy').mockResolvedValue(true);
    vi.spyOn(redisService, 'isHealthy').mockResolvedValue(true);

    const result = await useCase.execute();

    expect(result).toEqual({
      status: 'ok',
      services: {
        database: { status: 'up' },
        redis: { status: 'up' },
      },
    });
  });

  it('should return error when DB is down', async () => {
    vi.spyOn(prismaService, 'isHealthy').mockResolvedValue(false);
    vi.spyOn(redisService, 'isHealthy').mockResolvedValue(true);

    const result = await useCase.execute();

    expect(result).toEqual({
      status: 'error',
      services: {
        database: { status: 'down' },
        redis: { status: 'up' },
      },
    });
  });
});
