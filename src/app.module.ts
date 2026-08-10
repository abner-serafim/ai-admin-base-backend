import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { CustomLoggerModule } from '@core/logger/logger.module';
import { HealthModule } from '@modules/health/health.module';
import { AdminModule } from '@core/admin/admin.module';
import { AuthModule } from '@modules/auth/auth.module';

@Module({
  imports: [DatabaseModule, RedisModule, CustomLoggerModule, HealthModule, AdminModule, AuthModule],
})
export class AppModule {}
