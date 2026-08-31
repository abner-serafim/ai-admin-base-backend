import { bffClient } from '../http/http-client';
import { EntityMeta } from '@shared/contracts';
import { AdminListResponse } from './admin.types';

export class AdminService {
  static async getMetadata(entity: string): Promise<EntityMeta> {
    const res = await bffClient.get<EntityMeta>(`/admin/${entity}/schema`);
    return res.data;
  }

  static async listRecords<T>(entity: string, queryParams: string = ''): Promise<AdminListResponse<T>> {
    const query = queryParams ? `?${queryParams}` : '';
    const res = await bffClient.get<T[]>(`/admin/${entity}${query}`);
    return { data: res.data, meta: res.meta };
  }

  static async getRecordById<T>(entity: string, id: number | string): Promise<T> {
    const res = await bffClient.get<T>(`/admin/${entity}/${id}`);
    return res.data;
  }

  static async createRecord<T>(entity: string, payload: any): Promise<T> {
    const res = await bffClient.post<T>(`/admin/${entity}`, payload);
    return res.data;
  }

  static async updateRecord<T>(entity: string, id: number | string, payload: any): Promise<T> {
    const res = await bffClient.patch<T>(`/admin/${entity}/${id}`, payload);
    return res.data;
  }

  static async deleteRecord(entity: string, id: number | string): Promise<void> {
    await bffClient.delete(`/admin/${entity}/${id}`);
  }
}
