import { z } from 'zod';
import * as dotenv from 'dotenv';

dotenv.config();

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL_WRITE: z.string().default(process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/enterprise_db'),
  DATABASE_URL_READ: z.string().default(process.env.DATABASE_URL || 'mysql://root:root@localhost:3306/enterprise_db'),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  JWT_SECRET: z.string().default('super-secret-jwt-key-change-in-production'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('❌ Environment variables validation failed:', result.error.format());
    throw new Error('Invalid environment variables configuration');
  }
  return result.data;
}

export const env = validateEnv();
