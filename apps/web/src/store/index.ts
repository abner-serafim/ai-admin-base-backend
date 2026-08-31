import { configureStore } from '@reduxjs/toolkit';
import { uiReducer } from './slices/ui/ui.slice';
import { adminTableReducer } from './slices/admin-table/admin-table.slice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    adminTable: adminTableReducer,
  },
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export * from './slices/ui/ui.slice';
export * from './slices/ui/ui.types';
export * from './slices/admin-table/admin-table.slice';
export * from './slices/admin-table/admin-table.types';
export * from './hooks';
