import { z } from 'zod';

export const passwordComplexityRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

export const PasswordSchema = z
  .string()
  .min(8, 'A senha deve conter no mínimo 8 caracteres')
  .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula')
  .regex(/[a-z]/, 'Deve conter ao menos uma letra minúscula')
  .regex(/[0-9]/, 'Deve conter ao menos um número')
  .regex(/[@$!%*?&#]/, 'Deve conter ao menos um caractere especial (@$!%*?&#)');

export const CreateUsuarioContract = z.object({
  nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  login: z.string().min(3, 'Login deve ter no mínimo 3 caracteres'),
  email: z.string().email('Formato de e-mail inválido'),
  senha: PasswordSchema,
  perfis: z.array(z.number()).min(1, 'Selecione ao menos um perfil de acesso'),
});

export const UpdateUsuarioContract = z.object({
  nome: z.string().min(3).optional(),
  login: z.string().min(3).optional(),
  email: z.string().email().optional(),
  senha: z.union([PasswordSchema, z.literal('')]).optional(),
  inativo: z.boolean().optional(),
  perfis: z.array(z.number()).optional(),
});

export type CreateUsuarioInput = z.infer<typeof CreateUsuarioContract>;
export type UpdateUsuarioInput = z.infer<typeof UpdateUsuarioContract>;
