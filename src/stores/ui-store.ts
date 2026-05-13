// ─────────────────────────────────────────────
//  UI Store — Zustand
//  Manages global transient UI state that needs
//  to cross component boundaries without props.
// ─────────────────────────────────────────────
import { create } from "zustand";

interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  // ⌘K Search palette
  searchOpen: boolean;
  // Generic modal (keyed by string ID)
  activeModal: string | null;
  activeModalData: unknown;
  // Global Loader
  isGlobalLoading: boolean;
  globalLoadingMessage: string;
}

interface UIActions {
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  openSearch: () => void;
  closeSearch: () => void;
  openModal: (id: string, data?: unknown) => void;
  closeModal: () => void;
  showGlobalLoader: (message?: string) => void;
  hideGlobalLoader: () => void;
}

export const useUIStore = create<UIState & UIActions>((set) => ({
  // ── State ──────────────────────────────────
  sidebarOpen: true,
  mobileSidebarOpen: false,
  searchOpen: false,
  activeModal: null,
  activeModalData: null,
  isGlobalLoading: false,
  globalLoadingMessage: "Loading...",

  // ── Actions ────────────────────────────────
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  openSearch: () => set({ searchOpen: true }),
  closeSearch: () => set({ searchOpen: false }),

  openModal: (id, data = null) =>
    set({ activeModal: id, activeModalData: data }),
  closeModal: () => set({ activeModal: null, activeModalData: null }),

  showGlobalLoader: (message = "Loading...") => 
    set({ isGlobalLoading: true, globalLoadingMessage: message }),
  hideGlobalLoader: () => 
    set({ isGlobalLoading: false }),
}));
