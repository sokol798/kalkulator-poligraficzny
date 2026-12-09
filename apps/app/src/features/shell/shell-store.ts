/** Stan powłoki aplikacji: menu boczne (szuflada). */
import { create } from 'zustand';

interface ShellState {
  drawer: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useShell = create<ShellState>()((set) => ({
  drawer: false,
  openDrawer: () => set({ drawer: true }),
  closeDrawer: () => set({ drawer: false }),
}));
