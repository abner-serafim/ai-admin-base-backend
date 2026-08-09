import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { env } from '@config/env.config';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public writeClient: PrismaClient;
  public readClient: PrismaClient;

  constructor() {
    this.writeClient = new PrismaClient({
      datasources: {
        db: { url: env.DATABASE_URL_WRITE },
      },
    });

    this.readClient = new PrismaClient({
      datasources: {
        db: { url: env.DATABASE_URL_READ },
      },
    });
  }

  async onModuleInit() {
    try {
      await this.writeClient.$connect();
      await this.readClient.$connect();
    } catch (err) {
      // Allow startup even if DB is down during initialization for resilience
    }
  }

  async onModuleDestroy() {
    await this.writeClient.$disconnect();
    await this.readClient.$disconnect();
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.readClient.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      return false;
    }
  }
}
