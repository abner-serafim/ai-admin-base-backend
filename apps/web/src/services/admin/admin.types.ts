import { EntityMeta, PaginationMeta } from '@shared/contracts';

export interface AdminListResponse<T> {
  data: T[];
  meta?: PaginationMeta;
}
