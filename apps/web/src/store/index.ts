import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  sidebarOpen: boolean;
  drawerOpen: boolean;
  activeEntity: string | null;
}

const initialState: UiState = {
  sidebarOpen: true,
  drawerOpen: false,
  activeEntity: null,
};

const uiSlice = createSlice({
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
  },
});

export const { toggleSidebar, setSidebarOpen, toggleDrawer, setDrawerOpen, setActiveEntity } = uiSlice.actions;

export const store = configureStore({
  reducer: {
    ui: uiSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
