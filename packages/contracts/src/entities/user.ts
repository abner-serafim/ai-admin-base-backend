import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number().int().positive(),
  nome: z.string().min(1).max(150),
  email: z.string().email().max(150),
  login: z.string().min(3).max(50),
  inativo: z.boolean().default(false),
  criadoEm: z.date().or(z.string()),
  editadoEm: z.date().or(z.string()).nullable().optional(),
});

export const CreateUserSchema = z.object({
  nome: z.string().min(1, 'Nome é obrigatório').max(150),
  email: z.string().email('E-mail inválido').max(150),
  login: z.string().min(3, 'Login deve ter no mínimo 3 caracteres').max(50),
  senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres').max(255),
  inativo: z.boolean().default(false).optional(),
  perfis: z.array(z.number().int()).optional(),
});

export const UpdateUserSchema = CreateUserSchema.partial().omit({ login: true });

export type UserDTO = z.infer<typeof UserSchema>;
export type CreateUserDTO = z.infer<typeof CreateUserSchema>;
export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;
