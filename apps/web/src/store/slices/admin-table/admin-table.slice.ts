import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AdminTableState } from './admin-table.types';

const initialState: AdminTableState = {
  selectedRowIds: {},
  visibleColumns: {},
  pageSizes: {},
};

export const adminTableSlice = createSlice({
  name: 'adminTable',
  initialState,
  reducers: {
    setSelectedRows: (
      state,
      action: PayloadAction<{ entity: string; ids: (number | string)[] }>
    ) => {
      state.selectedRowIds[action.payload.entity] = action.payload.ids;
    },
    toggleRowSelection: (
      state,
      action: PayloadAction<{ entity: string; id: number | string }>
    ) => {
      const { entity, id } = action.payload;
      const current = state.selectedRowIds[entity] || [];
      if (current.includes(id)) {
        state.selectedRowIds[entity] = current.filter((item) => item !== id);
      } else {
        state.selectedRowIds[entity] = [...current, id];
      }
    },
    clearRowSelection: (state, action: PayloadAction<string>) => {
      state.selectedRowIds[action.payload] = [];
    },
    setVisibleColumns: (
      state,
      action: PayloadAction<{ entity: string; columns: string[] }>
    ) => {
      state.visibleColumns[action.payload.entity] = action.payload.columns;
    },
    setPageSize: (
      state,
      action: PayloadAction<{ entity: string; size: number }>
    ) => {
      state.pageSizes[action.payload.entity] = action.payload.size;
    },
  },
});

export const {
  setSelectedRows,
  toggleRowSelection,
  clearRowSelection,
  setVisibleColumns,
  setPageSize,
} = adminTableSlice.actions;

export const adminTableReducer = adminTableSlice.reducer;
