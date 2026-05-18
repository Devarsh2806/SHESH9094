import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export type Theme =
  | 'default' | 'midnight' | 'gold' | 'forest' | 'indigo' | 'diamond' | 'editorial' | 'ocean'
  | 'crimson' | 'sakura' | 'cyberpunk' | 'arctic' | 'terracotta' | 'vintage' | 'mars'
  | 'sage' | 'contrast' | 'amethyst' | 'sunset' | 'deepsea' | 'obsidian' | 'emerald'
  | 'solar' | 'nordic' | 'zen';

interface UIState {
  theme: Theme;
  sidebarCollapsed: boolean;
  sidebarMobileOpen: boolean;
  focusModeActive: boolean;
  searchOpen: boolean;
  pwaInstallPrompt: boolean;
}

const initialState: UIState = {
  theme: 'default',
  sidebarCollapsed: false,
  sidebarMobileOpen: false,
  focusModeActive: false,
  searchOpen: false,
  pwaInstallPrompt: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
      document.documentElement.setAttribute('data-theme', action.payload === 'default' ? '' : action.payload);
      localStorage.setItem('shesh-theme', action.payload);
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },
    toggleMobileSidebar: (state) => {
      state.sidebarMobileOpen = !state.sidebarMobileOpen;
    },
    toggleFocusMode: (state) => {
      state.focusModeActive = !state.focusModeActive;
    },
    setSearchOpen: (state, action: PayloadAction<boolean>) => {
      state.searchOpen = action.payload;
    },
    setPwaInstallPrompt: (state, action: PayloadAction<boolean>) => {
      state.pwaInstallPrompt = action.payload;
    },
  },
});

export const {
  setTheme,
  toggleSidebar,
  setSidebarCollapsed,
  toggleMobileSidebar,
  toggleFocusMode,
  setSearchOpen,
  setPwaInstallPrompt,
} = uiSlice.actions;

export default uiSlice.reducer;
