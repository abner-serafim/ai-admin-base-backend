import { Module } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { CustomLoggerModule } from '@core/logger/logger.module';
import { HealthModule } from '@modules/health/health.module';

@Module({
  imports: [DatabaseModule, RedisModule, CustomLoggerModule, HealthModule],
})
export class AppModule {}
