import { z } from 'zod';

export const ProfileSchema = z.object({
  id: z.number().int().positive(),
  nome: z.string().min(1).max(50),
  perfilPaiId: z.number().int().nullable().optional(),
  permissoes: z.record(z.any()).or(z.array(z.string())),
  criadoEm: z.date().or(z.string()),
  editadoEm: z.date().or(z.string()).nullable().optional(),
});

export const CreateProfileSchema = z.object({
  nome: z.string().min(1, 'Nome do perfil é obrigatório').max(50),
  perfilPaiId: z.number().int().nullable().optional(),
  permissoes: z.record(z.any()).or(z.array(z.string())),
});

export const UpdateProfileSchema = CreateProfileSchema.partial();

export type ProfileDTO = z.infer<typeof ProfileSchema>;
export type CreateProfileDTO = z.infer<typeof CreateProfileSchema>;
export type UpdateProfileDTO = z.infer<typeof UpdateProfileSchema>;
