import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  WheelEvent as ReactWheelEvent,
} from "react";
import { useEffect, useRef, useState } from "react";
import type { Page } from "@/types";
import { useTabs, type TabItem } from "@/stores/useTabs";
import type { NotebookAiLayoutMode } from "@/pages/workspace/components/notebook-ai/useNotebookAiPanel";
import { isFullscreenAiLayout } from "@/pages/workspace/components/notebook-ai/useNotebookAiPanel";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AiGradientIcon } from "@/components/ui/ai-gradient-icon";
import { useAiStatus } from "@/stores/useAiStatus";
import { useSidebarView } from "@/stores/useSidebarView";
import { getPageTitle } from "@/components/editor/utils/page-title";
import { cn, formatShortcut } from "@/lib/utils";
import { SingleTabTitle } from "./SingleTabTitle";
import {
  tabRailItemClassName,
  tabRailListClassName,
} from "./tabRailLayout";
import {
  listVisibleWorkspaceTabs,
  shouldEditTitleInTabPill,
} from "./visibleTabs";
import { useEditorSplitSelector } from "@/stores/useEditorSplit";
import { focusedPageIdOf } from "@/lib/editor-split/tree";

function sameFocusedPageMap(
  a: Record<string, string>,
  b: Record<string, string>,
) {
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => a[key] === b[key]);
}

function tabRailPageId(
  tab: TabItem,
  focusedByTabId: Record<string, string>,
): string {
  if (tab.type === "welcome" || tab.type === "notebook-ai") return tab.pageId;
  return focusedByTabId[tab.id] ?? tab.pageId;
}

interface SortableTabItemProps {
  tab: TabItem;
  tabPage?: Page;
  tabCount: number;
  isActive: boolean;
  isDirty: boolean;
  hasLeftTabs: boolean;
  hasRightTabs: boolean;
  hasOtherTabs: boolean;
  closeTabShortcutLabel: string;
  editTitleInPill: boolean;
  dragEnabled: boolean;
  onActivate: () => void;
  onClose: () => void;
  onCloseOthers: () => void;
  onCloseLeft: () => void;
  onCloseRight: () => void;
  onTogglePin: () => void;
  onPromotePreview: () => void;
  onLocateInTree?: () => void;
}

function SortableTabItem({
  tab,
  tabPage,
  tabCount,
  isActive,
  isDirty,
  hasLeftTabs,
  hasRightTabs,
  hasOtherTabs,
  closeTabShortcutLabel,
  editTitleInPill,
  dragEnabled,
  onActivate,
  onClose,
  onCloseOthers,
  onCloseLeft,
  onCloseRight,
  onTogglePin,
  onPromotePreview,
  onLocateInTree,
}: SortableTabItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tab.id, disabled: !dragEnabled });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };
  const title =
    tab.type === "welcome"
      ? "新标签页"
      : tabPage
        ? getPageTitle(tabPage)
        : "";

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={setNodeRef}
          style={style}
          {...attributes}
          {...(dragEnabled ? listeners : {})}
          role="tab"
          tabIndex={isActive ? 0 : -1}
          aria-selected={isActive}
          data-tab-id={tab.id}
          data-tab-active={isActive || undefined}
          data-tab-page-id={tab.pageId}
          data-tab-preview={tab.preview || undefined}
          data-tab-pinned={tab.pinned || undefined}
          onClick={onActivate}
          onDoubleClick={(event) => {
            if (!tab.preview) return;
            event.preventDefault();
            event.stopPropagation();
            onPromotePreview();
          }}
          onAuxClick={(e) => {
            if (e.button === 1) {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onActivate();
            }
          }}
          className={cn(
            "group relative @container flex items-center gap-1.5 px-3 text-[13px]",
            tabRailItemClassName(tabCount),
            isDragging && "opacity-60",
            isActive
              ? "bg-[var(--goose-interactive-selected)] font-medium text-[var(--goose-interactive-selected-fg)]"
              : "text-muted-foreground hover:bg-[var(--goose-surface-hover)] hover:text-foreground",
          )}
        >
          {tab.pinned && (
            <LucideIcons.Pin
              aria-label="已固定"
              className={cn(
                "h-3 w-3 shrink-0",
                isActive
                  ? "text-[var(--goose-interactive-selected-fg)]"
                  : "text-primary",
              )}
            />
          )}
          {isDirty && (
            <span
              aria-label="未保存"
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--goose-color-unsaved)]"
            />
          )}
          {editTitleInPill && tabPage ? (
            <SingleTabTitle
              key={`${tabPage.id}:${tabPage.localFilePath ?? ""}:${getPageTitle(tabPage)}`}
              page={tabPage}
              surface="tab-pill"
            />
          ) : (
            <span
              className={cn(
                "min-w-0 flex-1 truncate no-underline",
                tab.preview && "italic",
                !isActive && tab.preview && "text-muted-foreground",
                isDirty && "font-medium",
                isDirty && !tab.preview && "italic",
              )}
            >
              {title}
            </span>
          )}
          <TooltipProvider delayDuration={2000}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "hidden h-5 w-5 shrink-0 rounded-full p-0 transition-none",
                    isActive
                      ? "@[64px]:flex text-[var(--goose-interactive-selected-fg)] opacity-80 hover:bg-[rgba(15,23,42,0.08)] hover:opacity-100 dark:hover:bg-[rgba(255,255,255,0.12)]"
                      : "@[64px]:group-hover:flex text-muted-foreground hover:bg-[rgba(15,23,42,0.08)] hover:text-foreground dark:hover:bg-[rgba(255,255,255,0.12)]",
                  )}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    onClose();
                  }}
                  aria-label="关闭标签页"
                >
                  <LucideIcons.X className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <div className="flex items-center gap-2">
                  <span>关闭标签页</span>
                  {closeTabShortcutLabel && (
                    <span className="text-[11px] text-muted-foreground">
                      {closeTabShortcutLabel}
                    </span>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-[200px]">
        {tab.type !== "welcome" && onLocateInTree && (
          <>
            <ContextMenuItem onSelect={onLocateInTree}>
              在文件树中定位
            </ContextMenuItem>
            <ContextMenuSeparator />
          </>
        )}
        <ContextMenuItem onSelect={onTogglePin}>
          {tab.pinned ? "取消固定" : "固定标签"}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={onClose}>
          关闭
          {closeTabShortcutLabel && (
            <span className="ml-auto text-xs text-muted-foreground">
              {closeTabShortcutLabel}
            </span>
          )}
        </ContextMenuItem>
        <ContextMenuItem onSelect={onCloseOthers} disabled={!hasOtherTabs}>
          关闭其他标签页
        </ContextMenuItem>
        <ContextMenuItem onSelect={onCloseLeft} disabled={!hasLeftTabs}>
          关闭左侧标签页
        </ContextMenuItem>
        <ContextMenuItem onSelect={onCloseRight} disabled={!hasRightTabs}>
          关闭右侧标签页
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

interface TabRailProps {
  page?: Page;
  onOpenSearch: () => void;
  onBeforeActivateTab?: () => void;
  aiPanelOpen?: boolean;
  aiLayoutMode?: NotebookAiLayoutMode;
  onToggleAiPanel?: () => void;
  showAiOnTabRail?: boolean;
}

const actionButtonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground aria-pressed:bg-[var(--goose-interactive-selected)] aria-pressed:text-[var(--goose-interactive-selected-fg)] aria-pressed:hover:bg-[var(--goose-interactive-selected)] aria-pressed:hover:text-[var(--goose-interactive-selected-fg)]";

export function TabRail({
  page,
  onOpenSearch,
  onBeforeActivateTab,
  aiPanelOpen,
  aiLayoutMode = "fullscreen",
  onToggleAiPanel,
  showAiOnTabRail = false,
}: TabRailProps) {
  const aiPhase = useAiStatus((state) => state.phase);
  const aiDoneToken = useAiStatus((state) => state.doneToken);
  const getPage = usePages((s) => s.getPage);
  const activeNotebookId = useNotebooks((state) => state.activeNotebookId);
  const dirtyLocalPageIds = usePages((state) => state.dirtyLocalPageIds);
  const isTabDirty = (tabPageId: string) =>
    Boolean(dirtyLocalPageIds?.[tabPageId]);
  const openTabs = useTabs((state) => state.openTabs);
  const activeTabId = useTabs((state) => state.activeTabId);
  const setActiveTab = useTabs((state) => state.setActiveTab);
  const closeTab = useTabs((state) => state.closeTab);
  const reorderTabs = useTabs((state) => state.reorderTabs);
  const togglePinTab = useTabs((state) => state.togglePinTab);
  const promotePreviewTab = useTabs((state) => state.promotePreviewTab);
  const syncNotebookForPage = useTabs((state) => state.syncNotebookForPage);
  const setExpandPageId = usePages((s) => s.setExpandPageId);
  const setSidebarCollapsedView = useSidebarView((s) => s.setSidebarCollapsed);
  const locateInTree = (pageId: string) => {
    setSidebarCollapsedView(false);
    syncNotebookForPage(pageId);
    setExpandPageId(pageId);
  };
  const closeTabShortcut = useSettings((state) => state.closeTabShortcut);
  const appShortcuts = useSettings((state) => state.appShortcuts);
  const visibleTabs = listVisibleWorkspaceTabs(
    openTabs,
    getPage,
    activeNotebookId,
  );
  const focusedPageByTabId = useEditorSplitSelector((state) => {
    const next: Record<string, string> = {};
    for (const tab of openTabs) {
      if (tab.type === "welcome" || tab.type === "notebook-ai") continue;
      const split = state.byTabId[tab.id];
      const pageId = split ? focusedPageIdOf(split) : null;
      if (pageId) next[tab.id] = pageId;
    }
    return next;
  }, sameFocusedPageMap);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const tabsScrollerRef = useRef<HTMLDivElement>(null);
  const dragEnabled = visibleTabs.length >= 2;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  const handleTabDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = openTabs.findIndex((tab) => tab.id === active.id);
    const to = openTabs.findIndex((tab) => tab.id === over.id);
    if (from === -1 || to === -1) return;
    reorderTabs(from, to);
  };
  const closeTabShortcutLabel = closeTabShortcut
    ? formatShortcut(closeTabShortcut)
    : "";
  const toggleAiPanelShortcutLabel = appShortcuts.toggleAIPanel
    ? formatShortcut(appShortcuts.toggleAIPanel)
    : "";
  const editTitleInPill = shouldEditTitleInTabPill(visibleTabs);

  useEffect(() => {
    const scroller = tabsScrollerRef.current;
    if (!scroller) return;
    const scrollActiveIntoView = () => {
      scroller
        .querySelector<HTMLElement>('[data-tab-active="true"]')
        ?.scrollIntoView({ inline: "nearest", block: "nearest" });
      setIsOverflowing(scroller.scrollWidth > scroller.clientWidth);
    };
    scrollActiveIntoView();
    const observer = new ResizeObserver(scrollActiveIntoView);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [activeTabId, visibleTabs.length]);

  const handleTabsWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    const scroller = tabsScrollerRef.current;
    if (!scroller) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    scroller.scrollLeft += event.deltaY;
    event.preventDefault();
  };

  const handleTabListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, [data-page-title-field]")) return;
    if (visibleTabs.length < 2) return;
    const currentIndex = visibleTabs.findIndex((tab) => tab.id === activeTabId);
    if (currentIndex === -1) return;
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (currentIndex + delta + visibleTabs.length) % visibleTabs.length;
    const nextTab = visibleTabs[nextIndex];
    if (!nextTab) return;
    event.preventDefault();
    onBeforeActivateTab?.();
    setActiveTab(nextTab.id);
    requestAnimationFrame(() => {
      tabsScrollerRef.current
        ?.querySelector<HTMLElement>(`[data-tab-id="${nextTab.id}"]`)
        ?.focus();
    });
  };

  const tabItems = (
    <>
      {visibleTabs.map((tab) => {
        const displayPageId = tabRailPageId(tab, focusedPageByTabId);
        const tabPage =
          tab.type === "welcome" ? undefined : getPage(displayPageId);
        if (tab.type !== "welcome" && !tabPage) return null;
        const visibleIndex = visibleTabs.findIndex((t) => t.id === tab.id);
        return (
          <SortableTabItem
            key={tab.id}
            tab={{ ...tab, pageId: displayPageId }}
            tabPage={tabPage}
            tabCount={visibleTabs.length}
            isActive={
              activeTabId === tab.id &&
              !(aiPanelOpen && isFullscreenAiLayout(aiLayoutMode))
            }
            isDirty={isTabDirty(displayPageId)}
            hasLeftTabs={visibleIndex > 0}
            hasRightTabs={visibleIndex < visibleTabs.length - 1}
            hasOtherTabs={visibleTabs.length > 1}
            closeTabShortcutLabel={closeTabShortcutLabel}
            editTitleInPill={editTitleInPill}
            dragEnabled={dragEnabled}
            onActivate={() => {
              onBeforeActivateTab?.();
              setActiveTab(tab.id);
            }}
            onClose={() => closeTab(tab.id)}
            onCloseOthers={() => {
              visibleTabs
                .filter((item) => item.id !== tab.id)
                .forEach((item) => closeTab(item.id));
            }}
            onCloseLeft={() => {
              visibleTabs
                .slice(0, visibleIndex)
                .forEach((item) => closeTab(item.id));
            }}
            onCloseRight={() => {
              visibleTabs
                .slice(visibleIndex + 1)
                .forEach((item) => closeTab(item.id));
            }}
            onTogglePin={() => togglePinTab(tab.id)}
            onPromotePreview={() => promotePreviewTab(tab.id)}
            onLocateInTree={() => locateInTree(displayPageId)}
          />
        );
      })}
    </>
  );

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <div
        ref={tabsScrollerRef}
        role="tablist"
        aria-label="打开的标签页"
        className={cn(
          "relative @container min-w-0 flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          tabRailListClassName(visibleTabs.length),
        )}
        onWheel={handleTabsWheel}
        onKeyDown={handleTabListKeyDown}
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) {
            onBeforeActivateTab?.();
            useTabs.getState().openNewTab();
          }
        }}
      >
      {showAiOnTabRail ? (
        <TooltipProvider delayDuration={600}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={cn(
                  "ai-icon-button",
                  actionButtonClass,
                  "mr-0.5 shrink-0 text-foreground",
                )}
                data-ai-state={aiPhase}
                onClick={onToggleAiPanel}
                aria-label={aiPanelOpen ? "关闭 AI" : "打开 AI"}
                aria-pressed={aiPanelOpen}
              >
                <AiGradientIcon
                  key={aiPhase === "done" ? `done-${aiDoneToken}` : aiPhase}
                  className="h-4 w-4"
                  state={aiPhase}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <div className="flex items-center gap-2">
                <span>{aiPanelOpen ? "关闭 AI" : "打开 AI"}</span>
                {toggleAiPanelShortcutLabel && (
                  <span className="text-[11px] text-muted-foreground">
                    {toggleAiPanelShortcutLabel}
                  </span>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleTabDragEnd}
      >
        <SortableContext
          items={visibleTabs.map((tab) => tab.id)}
          strategy={horizontalListSortingStrategy}
        >
          {tabItems}
        </SortableContext>
      </DndContext>

      {openTabs.length === 0 && page && (
        <span className="truncate text-sm text-foreground/80">
          {getPageTitle(page)}
        </span>
      )}
    </div>

      {!page?.trashedAt && (
        <div className="flex shrink-0 items-center gap-0.5">
          <TooltipProvider delayDuration={600}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground"
                  onClick={onOpenSearch}
                >
                  <LucideIcons.Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <span>新标签页</span>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          {isOverflowing && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="outline-none inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground data-[state=open]:bg-[var(--goose-interactive-selected)] data-[state=open]:text-[var(--goose-interactive-selected-fg)]"
                  aria-label="全部标签页"
                >
                  <LucideIcons.ChevronDown
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[220px] outline-none"
                align="end"
                sideOffset={4}
              >
                {visibleTabs.map((tab) => {
                  const displayPageId = tabRailPageId(tab, focusedPageByTabId);
                  const tabPage =
                    tab.type === "welcome" ? undefined : getPage(displayPageId);
                  const title =
                    tab.type === "welcome"
                      ? "新标签页"
                      : tabPage
                        ? getPageTitle(tabPage)
                        : "";
                  const isActive =
                    activeTabId === tab.id &&
                    !(aiPanelOpen && isFullscreenAiLayout(aiLayoutMode));
                  return (
                    <DropdownMenuItem
                      key={tab.id}
                      className={cn(
                        "flex items-center gap-2 text-[13px]",
                        isActive &&
                          "bg-[var(--goose-interactive-selected)] text-[var(--goose-interactive-selected-fg)]",
                      )}
                      onSelect={() => {
                        onBeforeActivateTab?.();
                        setActiveTab(tab.id);
                        setTimeout(() => {
                          const scroller = tabsScrollerRef.current;
                          if (!scroller) return;
                          const el = scroller.querySelector<HTMLElement>(
                            `[data-tab-id="${tab.id}"]`,
                          );
                          el?.scrollIntoView({
                            inline: "nearest",
                            block: "nearest",
                          });
                        }, 0);
                      }}
                    >
                      {tab.pinned && (
                        <LucideIcons.Pin
                          className={cn(
                            "h-3 w-3 shrink-0",
                            isActive
                              ? "text-[var(--goose-interactive-selected-fg)]"
                              : "text-primary",
                          )}
                          strokeWidth={1.75}
                        />
                      )}
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate",
                          tab.preview && "italic",
                          !isActive && tab.preview && "text-muted-foreground",
                        )}
                      >
                        {title}
                      </span>
                      {isActive && (
                        <LucideIcons.Check
                          className="h-3.5 w-3.5 shrink-0 text-[var(--goose-interactive-selected-fg)]"
                          strokeWidth={1.75}
                        />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}
    </div>
  );
}
