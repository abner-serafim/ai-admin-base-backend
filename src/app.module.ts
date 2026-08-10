import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { CustomLoggerModule } from '@core/logger/logger.module';
import { HealthModule } from '@modules/health/health.module';
import { AdminModule } from '@core/admin/admin.module';

@Module({
  imports: [DatabaseModule, RedisModule, CustomLoggerModule, HealthModule, AdminModule],
})
export class AppModule {}
