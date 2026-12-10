import { v4 as uuidv4 } from "uuid";
import type { Page } from "@/types";
import { useNotebooks, DEFAULT_NOTEBOOK } from "../../../useNotebooks";
import { persistPageSnapshot } from "../../persistence";
import type { StoreSet, StoreGet } from "../hydrate";
import { flushEditorContent } from "../flushEditor";
import { useSettings } from "@/stores/useSettings";
import { pickRandomPageIcon } from "@/lib/randomPageIcon";
import { clonePageContent } from "./content";
import { focusNewPage } from "./hostFocus";

export const createPageAction = (
  set: StoreSet,
  get: StoreGet,
  parentId?: string,
  workspaceId = DEFAULT_NOTEBOOK,
  id?: string,
): string => {
  flushEditorContent();

  const notebook = useNotebooks.getState().notebooks[workspaceId];
  const icon = useSettings.getState().randomIconOnCreate
    ? pickRandomPageIcon()
    : undefined;

  const finalId = get().createPageRecord({
    workspaceId,
    parentId,
    id,
    ...(icon ? { icon } : {}),
  });
  set({ activePageId: finalId });
  useNotebooks.getState().setLastActivePage(workspaceId, finalId);
  focusNewPage(finalId);

  return finalId;
};

export const createPageRecordAction = (
  set: StoreSet,
  get: StoreGet,
  options: {
    workspaceId: string;
    parentId?: string;
    id?: string;
  } & Partial<Page>,
): string => {
  const { workspaceId, parentId, id, content, ...extra } = options;
  const finalId = id || uuidv4();
  const now = Date.now();
  const newPage: Page = {
    id: finalId,
    workspaceId,
    parentId,
    content: clonePageContent(content),
    isFolder: false,
    isLocked: false,
    fontSize: "default",
    fontFamily: "default",
    createdAt: now,
    updatedAt: now,
    order: now,
    ...extra,
  };

  set((state) => ({
    pages: { ...state.pages, [finalId]: newPage },
  }));

  persistPageSnapshot(get().pages[finalId]);
  return finalId;
};
