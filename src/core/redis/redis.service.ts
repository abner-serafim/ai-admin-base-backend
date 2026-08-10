import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { env } from '@config/env.config';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  public client: Redis;

  constructor() {
    this.client = new Redis({
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD || undefined,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
  }

  async onModuleInit() {
    try {
      await this.client.connect();
    } catch (err) {
      // Allow startup resilience even if Redis is temporarily unreachable
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  async isHealthy(): Promise<boolean> {
    try {
      const res = await this.client.ping();
      return res === 'PONG';
    } catch (error) {
      return false;
    }
  }

  async hasPermission(userId: number | string, permission: string): Promise<boolean> {
    try {
      const key = `user:${userId}:permissions`;
      const exists = await this.client.sismember(key, permission);
      return exists === 1;
    } catch (error) {
      return false;
    }
  }

  async setPermissions(userId: number | string, permissions: string[]): Promise<void> {
    try {
      const key = `user:${userId}:permissions`;
      await this.client.del(key);
      if (permissions && permissions.length > 0) {
        await this.client.sadd(key, ...permissions);
      }
    } catch (error) {
      // Resilience fallback
    }
  }

  async clearPermissions(userId: number | string): Promise<void> {
    try {
      const key = `user:${userId}:permissions`;
      await this.client.del(key);
    } catch (error) {
      // Resilience fallback
    }
  }
}
