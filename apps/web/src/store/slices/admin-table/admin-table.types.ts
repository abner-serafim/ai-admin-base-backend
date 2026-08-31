export interface AdminTableState {
  selectedRowIds: Record<string, (number | string)[]>;
  visibleColumns: Record<string, string[]>;
  pageSizes: Record<string, number>;
}
