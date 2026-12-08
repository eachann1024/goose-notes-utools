import { createSelectorStore } from "@/stores/shared/createSelectorStore";

interface LocalSourceViewState {
  /** 仅存内存：按 pageId 记录当前是否处于源码编辑模式 */
  activePageIds: Record<string, boolean>;
  setSourceMode: (pageId: string, enabled: boolean) => void;
  toggleSourceMode: (pageId: string) => void;
}

export const useLocalSourceView = createSelectorStore<LocalSourceViewState>(
  (set) => ({
    activePageIds: {},
    setSourceMode: (pageId, enabled) =>
      set((state) => {
        if (Boolean(state.activePageIds[pageId]) === enabled) return state;
        if (!enabled) {
          const next = { ...state.activePageIds };
          delete next[pageId];
          return { activePageIds: next };
        }
        return {
          activePageIds: { ...state.activePageIds, [pageId]: true },
        };
      }),
    toggleSourceMode: (pageId) =>
      set((state) => {
        const nextEnabled = !state.activePageIds[pageId];
        if (!nextEnabled) {
          const next = { ...state.activePageIds };
          delete next[pageId];
          return { activePageIds: next };
        }
        return {
          activePageIds: { ...state.activePageIds, [pageId]: true },
        };
      }),
  }),
);
