import { bffClient } from '../http/http-client';
import { LoginCredentials, AuthSuccessData } from '@shared/contracts';

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<AuthSuccessData> {
    const res = await bffClient.post<AuthSuccessData>('/auth/login', credentials);
    return res.data;
  }

  static async logout(): Promise<void> {
    await bffClient.post('/auth/logout');
  }

  static async refreshToken(refreshToken: string): Promise<AuthSuccessData> {
    const res = await bffClient.post<AuthSuccessData>('/auth/refresh_token', { refreshToken });
    return res.data;
  }
}
