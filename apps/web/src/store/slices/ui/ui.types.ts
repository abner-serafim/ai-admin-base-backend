import { AuthUserPayload } from '@shared/contracts';

export interface UiState {
  sidebarOpen: boolean;
  drawerOpen: boolean;
  activeEntity: string | null;
  user: AuthUserPayload | null;
}
