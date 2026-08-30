import { Module, OnModuleInit } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { HasherService } from '@core/security/hasher.service';
import { JwtAuthGuard } from '@core/security/jwt-auth.guard';
import { AdminRegistryService } from './registry/admin-registry.service';
import { GenericAdminRepository } from './repositories/generic-admin.repository';
import { AdminSessionService } from './services/admin-session.service';
import { AdminListUseCase } from './use-cases/admin-list.use-case';
import { AdminFindOneUseCase } from './use-cases/admin-find-one.use-case';
import { AdminCreateUseCase } from './use-cases/admin-create.use-case';
import { AdminUpdateUseCase } from './use-cases/admin-update.use-case';
import { AdminDeleteUseCase } from './use-cases/admin-delete.use-case';
import { AdminSchemaUseCase } from './use-cases/admin-schema.use-case';
import { AdminSessionSaveUseCase } from './use-cases/admin-session-save.use-case';
import { AdminSessionGetUseCase } from './use-cases/admin-session-get.use-case';
import { AdminSessionDeleteUseCase } from './use-cases/admin-session-delete.use-case';
import { AdminGenericController } from './controllers/admin-generic.controller';
import { CategoriaAdminMetadata } from '@modules/categorias/categoria.metadata';
import { UsuarioAdminMetadata } from '@modules/usuarios/usuario.metadata';
import { PerfilAdminMetadata } from '@modules/perfis/perfil.metadata';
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
  controllers: [AdminGenericController],
  providers: [
    HasherService,
    JwtAuthGuard,
    AdminRegistryService,
    GenericAdminRepository,
    AdminSessionService,
    AdminListUseCase,
    AdminFindOneUseCase,
    AdminCreateUseCase,
    AdminUpdateUseCase,
    AdminDeleteUseCase,
    AdminSchemaUseCase,
    AdminSessionSaveUseCase,
    AdminSessionGetUseCase,
    AdminSessionDeleteUseCase,
  ],
  exports: [
    AdminRegistryService,
    GenericAdminRepository,
    AdminSessionService,
    AdminListUseCase,
    AdminFindOneUseCase,
    AdminCreateUseCase,
    AdminUpdateUseCase,
    AdminDeleteUseCase,
    AdminSchemaUseCase,
    AdminSessionSaveUseCase,
    AdminSessionGetUseCase,
    AdminSessionDeleteUseCase,
  ],
})
export class AdminModule implements OnModuleInit {
  constructor(private readonly registry: AdminRegistryService) {}

  onModuleInit() {
    this.registry.register(CategoriaAdminMetadata);
    this.registry.register(UsuarioAdminMetadata);
    this.registry.register(PerfilAdminMetadata);
  }
}
