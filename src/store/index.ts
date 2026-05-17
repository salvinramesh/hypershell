import { create } from 'zustand';
import type { Connection, ConnectionGroup } from '../types';

/* ============================================================
   Theme Store
   ============================================================ */
interface ThemeState {
  theme: 'dark' | 'light';
  toggle: () => void;
  set: (t: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: 'dark',
  toggle: () => set((s) => {
    const next = s.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    return { theme: next };
  }),
  set: (t) => {
    document.documentElement.setAttribute('data-theme', t);
    set({ theme: t });
  },
}));

/* ============================================================
   Sidebar Store
   ============================================================ */
interface SidebarState {
  collapsed: boolean;
  activeSection: string;
  toggle: () => void;
  setSection: (s: string) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  collapsed: false,
  activeSection: 'connections',
  toggle: () => set((s) => ({ collapsed: !s.collapsed })),
  setSection: (section) => set({ activeSection: section }),
}));

/* ============================================================
   Tab Store
   ============================================================ */
export interface Tab {
  id: string;
  title: string;
  type: 'terminal' | 'sftp' | 'editor' | 'settings' | 'admin';
  connectionId?: string;
  icon?: string;
}

interface TabState {
  tabs: Tab[];
  activeTabId: string | null;
  addTab: (tab: Tab) => void;
  removeTab: (id: string) => void;
  setActive: (id: string) => void;
  updateTab: (id: string, updates: Partial<Tab>) => void;
}

export const useTabStore = create<TabState>((set) => ({
  tabs: [],
  activeTabId: null,
  addTab: (tab) => set((s) => ({ tabs: [...s.tabs, tab], activeTabId: tab.id })),
  removeTab: (id) => set((s) => {
    const tabs = s.tabs.filter((t) => t.id !== id);
    const activeTabId = s.activeTabId === id
      ? (tabs.length > 0 ? tabs[tabs.length - 1].id : null)
      : s.activeTabId;
    return { tabs, activeTabId };
  }),
  setActive: (id) => set({ activeTabId: id }),
  updateTab: (id, updates) => set((s) => ({
    tabs: s.tabs.map((t) => t.id === id ? { ...t, ...updates } : t),
  })),
}));

/* ============================================================
   Connection Store
   ============================================================ */
interface ConnectionState {
  connections: Connection[];
  groups: ConnectionGroup[];
  searchQuery: string;
  setConnections: (c: Connection[]) => void;
  addConnection: (c: Connection) => void;
  updateConnection: (id: string, c: Partial<Connection>) => void;
  removeConnection: (id: string) => void;
  setGroups: (g: ConnectionGroup[]) => void;
  setSearchQuery: (q: string) => void;
  toggleFavorite: (id: string) => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  connections: [],
  groups: [],
  searchQuery: '',
  setConnections: (connections) => set({ connections }),
  addConnection: (c) => set((s) => ({ connections: [...s.connections, c] })),
  updateConnection: (id, updates) => set((s) => ({
    connections: s.connections.map((c) => c.id === id ? { ...c, ...updates } : c),
  })),
  removeConnection: (id) => set((s) => ({
    connections: s.connections.filter((c) => c.id !== id),
  })),
  setGroups: (groups) => set({ groups }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  toggleFavorite: (id) => set((s) => ({
    connections: s.connections.map((c) =>
      c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
    ),
  })),
}));

/* ============================================================
   Command Palette Store
   ============================================================ */
interface PaletteState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

export const usePaletteStore = create<PaletteState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
}));

/* ============================================================
   Vault Store
   ============================================================ */
interface VaultState {
  isLocked: boolean;
  lock: () => void;
  unlock: () => void;
}

export const useVaultStore = create<VaultState>((set) => ({
  isLocked: true,
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false }),
}));
