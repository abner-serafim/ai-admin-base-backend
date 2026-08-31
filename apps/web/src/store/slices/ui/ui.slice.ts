import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UiState } from './ui.types';
import { AuthUserPayload } from '@shared/contracts';

const initialState: UiState = {
  sidebarOpen: true,
  drawerOpen: false,
  activeEntity: null,
  user: null,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    toggleDrawer: (state) => {
      state.drawerOpen = !state.drawerOpen;
    },
    setDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.drawerOpen = action.payload;
    },
    setActiveEntity: (state, action: PayloadAction<string | null>) => {
      state.activeEntity = action.payload;
    },
    setUser: (state, action: PayloadAction<AuthUserPayload | null>) => {
      state.user = action.payload;
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleDrawer,
  setDrawerOpen,
  setActiveEntity,
  setUser,
} = uiSlice.actions;

export const uiReducer = uiSlice.reducer;
