import { Module, OnModuleInit } from '@nestjs/common';
import { DatabaseModule } from '@core/database/database.module';
import { RedisModule } from '@core/redis/redis.module';
import { AdminRegistryService } from './registry/admin-registry.service';
import { GenericAdminRepository } from './repositories/generic-admin.repository';
import { AdminListUseCase } from './use-cases/admin-list.use-case';
import { AdminFindOneUseCase } from './use-cases/admin-find-one.use-case';
import { AdminCreateUseCase } from './use-cases/admin-create.use-case';
import { AdminUpdateUseCase } from './use-cases/admin-update.use-case';
import { AdminDeleteUseCase } from './use-cases/admin-delete.use-case';
import { AdminSchemaUseCase } from './use-cases/admin-schema.use-case';
import { AdminGenericController } from './controllers/admin-generic.controller';
import { CategoriaAdminMetadata } from '@modules/categorias/categoria.metadata';

@Module({
  imports: [DatabaseModule, RedisModule],
  controllers: [AdminGenericController],
  providers: [
    AdminRegistryService,
    GenericAdminRepository,
    AdminListUseCase,
    AdminFindOneUseCase,
    AdminCreateUseCase,
    AdminUpdateUseCase,
    AdminDeleteUseCase,
    AdminSchemaUseCase,
  ],
  exports: [
    AdminRegistryService,
    GenericAdminRepository,
    AdminListUseCase,
    AdminFindOneUseCase,
    AdminCreateUseCase,
    AdminUpdateUseCase,
    AdminDeleteUseCase,
    AdminSchemaUseCase,
  ],
})
export class AdminModule implements OnModuleInit {
  constructor(private readonly registry: AdminRegistryService) {}

  onModuleInit() {
    // Register initial entity metadata definitions
    this.registry.register(CategoriaAdminMetadata);
  }
}
