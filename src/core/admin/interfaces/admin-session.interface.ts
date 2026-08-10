import { z } from 'zod';

export interface AdminSessionState {
  resource: string;
  sessionId: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
  filter?: Record<string, any>;
  updatedAt: string;
}

export const SaveSessionSchema = z.object({
  session: z.string().min(1, 'session identifier é obrigatório'),
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(100).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  search: z.string().optional(),
  filter: z.record(z.any()).optional(),
});

export type SaveSessionDto = z.infer<typeof SaveSessionSchema>;
