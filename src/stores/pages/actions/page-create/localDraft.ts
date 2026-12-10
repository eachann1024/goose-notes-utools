import { isUnsavedLocalPage } from "@/lib/unsavedLocalPage";
import type { StoreSet, StoreGet } from "../hydrate";

export const createUnsavedLocalPageAction = (
  _set: StoreSet,
  _get: StoreGet,
  _workspaceId: string,
  _parentId?: string,
): string => {
  return "";
};

export const discardUnsavedLocalPageAction = (
  set: StoreSet,
  get: StoreGet,
  pageId: string,
): void => {
  const page = get().pages[pageId];
  if (!isUnsavedLocalPage(page)) return;
  set((state) => {
    const nextPages = { ...state.pages };
    delete nextPages[pageId];
    const nextDirty = { ...state.dirtyLocalPageIds };
    delete nextDirty[pageId];
    return {
      pages: nextPages,
      dirtyLocalPageIds: nextDirty,
      activePageId: state.activePageId === pageId ? null : state.activePageId,
    };
  });
};
