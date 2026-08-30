import { z } from 'zod';

export const LoginCredentialsSchema = z.object({
  login: z.string().min(1, 'Login é obrigatório'),
  senha: z.string().min(1, 'Senha é obrigatória'),
});

export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;

export interface AuthUserPayload {
  id: number;
  nome: string;
  login: string;
  email: string;
  perfis?: number[];
  permissoes?: string[];
}

export interface AuthSuccessData {
  accessToken: string;
  refreshToken?: string;
  usuario?: AuthUserPayload;
}
