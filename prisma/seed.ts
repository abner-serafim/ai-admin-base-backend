import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import Redis from 'ioredis';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL_WRITE || process.env.DATABASE_URL_READ,
    },
  },
});

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
});

async function main() {
  console.log('🌱 Iniciando seeding do banco de dados e Redis...');

  const initialPermissions = [
    'USUARIO:menu',
    'USUARIO:list',
    'USUARIO:create',
    'USUARIO:update',
    'USUARIO:view',
    'USUARIO:delete',
    'PERFIL:menu',
    'PERFIL:list',
    'PERFIL:create',
    'PERFIL:update',
    'PERFIL:view',
    'PERFIL:delete',
  ];

  // 1. Criar Perfil Administrador (id: 1)
  const perfilAdmin = await prisma.perfil.upsert({
    where: { id: 1 },
    update: {
      nome: 'Administrador',
      permissoes: initialPermissions,
    },
    create: {
      id: 1,
      nome: 'Administrador',
      permissoes: initialPermissions,
    },
  });
  console.log(`✅ Perfil Administrador criado/atualizado: ID ${perfilAdmin.id}`);

  // 2. Hash da Senha "admin" via Argon2id
  const hashedPassword = await argon2.hash('admin', { type: argon2.argon2id });

  // 3. Criar Usuário Admin (id: 1)
  const usuarioAdmin = await prisma.usuario.upsert({
    where: { id: 1 },
    update: {
      nome: 'Admin',
      login: 'admin',
      email: 'admin@admin.com',
      senha: hashedPassword,
    },
    create: {
      id: 1,
      nome: 'Admin',
      login: 'admin',
      email: 'admin@admin.com',
      senha: hashedPassword,
    },
  });
  console.log(`✅ Usuário Admin criado/atualizado: ID ${usuarioAdmin.id} (${usuarioAdmin.email})`);

  // 4. Associar UsuarioPerfil (usuario: 1, perfil: 1)
  await prisma.usuarioPerfil.upsert({
    where: {
      usuarioId_perfilId: {
        usuarioId: usuarioAdmin.id,
        perfilId: perfilAdmin.id,
      },
    },
    update: {},
    create: {
      usuarioId: usuarioAdmin.id,
      perfilId: perfilAdmin.id,
    },
  });
  console.log(`✅ Relacionamento UsuarioPerfil (1 -> 1) estabelecido.`);

  // 5. Salvar no Redis as permissões do usuário em tempo real
  const redisKey = `user:${usuarioAdmin.id}:permissions`;
  await redis.del(redisKey);
  await redis.sadd(redisKey, ...initialPermissions);
  console.log(`⚡ Permissões salvas no Redis sob a chave '${redisKey}'.`);

  console.log('🎉 Seeding concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    redis.disconnect();
  });
