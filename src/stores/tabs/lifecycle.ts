import type {
  TabsLifecycleStore,
  TabsPersistenceState,
  TabsPersistenceHelpers,
} from "./types";
import { syncEditorSplitsToOpenTabs } from "./queries";

export function registerTabsLifecycle(
  store: TabsLifecycleStore,
  _state: TabsPersistenceState,
  { persistTabs }: TabsPersistenceHelpers,
): void {
  // 标签状态变化时持久化（跨会话恢复上次打开的标签）。
  if (typeof window !== "undefined") {
    store.subscribe((state) => persistTabs(state));
    store.subscribe((state, prev) => {
      if (
        state.openTabs === prev.openTabs &&
        state.activeTabId === prev.activeTabId
      ) {
        return;
      }
      syncEditorSplitsToOpenTabs(state.openTabs, state.activeTabId);
    });
    syncEditorSplitsToOpenTabs(
      store.getState().openTabs,
      store.getState().activeTabId,
    );
  }
}
