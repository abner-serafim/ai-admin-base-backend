import { Injectable } from '@nestjs/common';
import { RedisService } from '@core/redis/redis.service';
import { AdminSessionState } from '../interfaces/admin-session.interface';

@Injectable()
export class AdminSessionService {
  private readonly defaultTtlSeconds = 86400; // 24 Hours

  constructor(private readonly redisService: RedisService) {}

  private buildKey(resource: string, sessionId: string): string {
    return `admin:session:${resource.toLowerCase()}:${sessionId}`;
  }

  async saveSession(
    resource: string,
    sessionId: string,
    state: Partial<AdminSessionState>,
    ttlSeconds: number = this.defaultTtlSeconds,
  ): Promise<AdminSessionState> {
    const key = this.buildKey(resource, sessionId);
    const existing = (await this.getSession(resource, sessionId)) || ({} as Partial<AdminSessionState>);

    const updatedState: AdminSessionState = {
      resource: resource.toLowerCase(),
      sessionId,
      page: state.page ?? existing.page ?? 1,
      limit: state.limit ?? existing.limit ?? 10,
      sortBy: state.sortBy ?? existing.sortBy,
      sortOrder: state.sortOrder ?? existing.sortOrder,
      search: state.search ?? existing.search,
      filter: { ...(existing.filter || {}), ...(state.filter || {}) },
      updatedAt: new Date().toISOString(),
    };

    await this.redisService.client.set(key, JSON.stringify(updatedState), 'EX', ttlSeconds);
    return updatedState;
  }

  async getSession(resource: string, sessionId: string): Promise<AdminSessionState | null> {
    const key = this.buildKey(resource, sessionId);
    try {
      const data = await this.redisService.client.get(key);
      if (!data) return null;
      return JSON.parse(data) as AdminSessionState;
    } catch {
      return null;
    }
  }

  async deleteSession(resource: string, sessionId: string): Promise<boolean> {
    const key = this.buildKey(resource, sessionId);
    try {
      const deletedCount = await this.redisService.client.del(key);
      return deletedCount > 0;
    } catch {
      return false;
    }
  }
}
