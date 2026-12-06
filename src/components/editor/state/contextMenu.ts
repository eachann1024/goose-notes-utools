import { createSelectorStore } from "@/stores/shared/createSelectorStore";

interface ContextMenuStore {
  openMenuId: string | null;
  open: (id: string) => void;
  close: () => void;
  generateId: () => string;
}

let idCounter = 0;

export const useContextMenu = createSelectorStore<ContextMenuStore>((set) => ({
  openMenuId: null,
  
  open: (id) => set({ openMenuId: id }),
  
  close: () => set({ openMenuId: null }),
  
  generateId: () => `ctx-menu-${++idCounter}`
}))
