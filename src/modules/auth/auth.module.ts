import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { Argon2HasherService } from '@core/security/argon2-hasher.service';
import { HasherService } from '@core/security/hasher.service';
import { JwtAuthGuard } from '@core/security/jwt-auth.guard';
import { AuthController } from './controllers/auth.controller';
import { LoginUseCase } from './use-cases/login.use-case';
import { RefreshTokenUseCase } from './use-cases/refresh-token.use-case';
import { LogoutUseCase } from './use-cases/logout.use-case';
import { env } from '@config/env.config';

@Module({
  imports: [
    DatabaseModule,
    RedisModule,
    JwtModule.register({
      secret: env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    HasherService,
    Argon2HasherService,
    JwtAuthGuard,
    LoginUseCase,
    RefreshTokenUseCase,
    LogoutUseCase,
  ],
  exports: [JwtModule, JwtAuthGuard, HasherService, Argon2HasherService],
})
export class AuthModule {}
