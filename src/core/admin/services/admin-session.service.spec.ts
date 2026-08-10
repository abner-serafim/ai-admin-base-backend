import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AdminSessionService } from './admin-session.service';

describe('AdminSessionService', () => {
  let service: AdminSessionService;
  let mockRedisClient: any;

  beforeEach(() => {
    mockRedisClient = {
      set: vi.fn().mockResolvedValue('OK'),
      get: vi.fn(),
      del: vi.fn().mockResolvedValue(1),
    };

    const mockRedisService: any = {
      client: mockRedisClient,
    };

    service = new AdminSessionService(mockRedisService);
  });

  it('deve montar a chave escopada por recurso e sessionId', async () => {
    mockRedisClient.get.mockResolvedValue(null);

    await service.saveSession('usuarios', 'sess-123', {
      filter: { inativo: false },
      sortBy: 'nome',
    });

    expect(mockRedisClient.set).toHaveBeenCalledWith(
      'admin:session:usuarios:sess-123',
      expect.stringContaining('"resource":"usuarios"'),
      'EX',
      86400,
    );
  });

  it('deve retornar null se a sessão não existir no Redis', async () => {
    mockRedisClient.get.mockResolvedValue(null);

    const result = await service.getSession('usuarios', 'sess-inexistente');
    expect(result).toBeNull();
  });

  it('deve deletar a chave escopada do Redis ao chamar deleteSession', async () => {
    const result = await service.deleteSession('usuarios', 'sess-123');

    expect(mockRedisClient.del).toHaveBeenCalledWith('admin:session:usuarios:sess-123');
    expect(result).toBe(true);
  });
});
