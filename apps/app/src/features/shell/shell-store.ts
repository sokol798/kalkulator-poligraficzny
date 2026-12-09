/** Stan powłoki aplikacji: menu boczne (szuflada) i prośba o fokus wyszukiwarki na ekranie głównym. */
import { create } from 'zustand';

interface ShellState {
  drawer: boolean;
  /** Rośnie przy każdym „Szukaj” w menu – ekran główny ustawia wtedy kursor w polu wyszukiwania. */
  searchTick: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  requestSearch: () => void;
}

export const useShell = create<ShellState>()((set) => ({
  drawer: false,
  searchTick: 0,
  openDrawer: () => set({ drawer: true }),
  closeDrawer: () => set({ drawer: false }),
  requestSearch: () => set((s) => ({ searchTick: s.searchTick + 1, drawer: false })),
}));
