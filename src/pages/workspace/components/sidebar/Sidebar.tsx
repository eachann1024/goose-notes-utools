import { FavoritesSection } from "./FavoritesSection";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarMainTree } from "./main-tree/SidebarMainTree";
import { TrashList } from "./TrashList";
import type { SettingsTab } from "./settings/types";
import { useTabs } from "@/stores/useTabs";
import { useSidebarView } from "@/stores/useSidebarView";
import { useEffectiveSidebarCollapsed } from "@/hooks/useWorkspaceViewportCollapse";
import type { EditorRef } from "@/components/editor/core/Editor";
import { useSidebarResize } from "./hooks/useSidebarResize";
import { useSidebarItemHeight } from "./hooks/useSidebarItemHeight";
import { useSidebarEffects } from "./hooks/useSidebarEffects";
import { SidebarResizeEdge } from "./SidebarResizeEdge";
import { SidebarSectionHeader } from "./SidebarSectionHeader";
import { SidebarRenameDialog, useRenameDialog } from "./SidebarRenameDialog";
import { SidebarOutline } from "./SidebarOutline";
import { HistoryVersionList } from "../history/HistoryView";
import { useHistoryView } from "@/stores/useHistoryView";
import { closeNotebookAiIfFullscreen } from "../notebook-ai/useNotebookAiPanel";
import { isElectronHost } from "@/lib/local-vault";

// 设置页牵连导出/序列化管线（unified、katex、webdav 等），首次打开时再加载，不拖慢冷启动。
const loadSettingsDialog = () => import("./SettingsDialog");
const SettingsDialog = lazy(() =>
  loadSettingsDialog().then((m) => ({ default: m.SettingsDialog })),
);

const ThinklyFirstRunNotice = lazy(() => import("./ThinklyFirstRunNotice"));

type SidebarView = "pages" | "trash" | "outline";
type SidebarDragGuideMode = "sort" | "nest-ready";

interface SidebarDragGuideState {
  direction: "left" | "right";
  mode: SidebarDragGuideMode;
}

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  disableResize?: boolean;
  selectedPageId?: string | null;
  editorRef?: React.RefObject<EditorRef | null>;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
}

export function Sidebar({
  className,
  disableResize = false,
  selectedPageId,
  editorRef,
  scrollContainerRef,
}: SidebarProps) {
  const activePageId = usePages((s) => s.activePageId);
  const setActivePage = usePages((s) => s.setActivePage);
  const createPage = usePages((s) => s.createPage);
  const createLocalPage = usePages((s) => s.createLocalPage);
  const getPage = usePages((s) => s.getPage);
  const setExpandPageId = usePages((s) => s.setExpandPageId);
  const activeNotebookId = useNotebooks((s) => s.activeNotebookId);
  const isLocalFolder = useNotebooks((s) =>
    activeNotebookId ? s.notebooks[activeNotebookId]?.source === "local-folder" : false,
  );
  const openInCurrentTab = useTabs((s) => s.openInCurrentTab);
  const setExpanded = useSidebarView((s) => s.setExpanded);
  const sidebarCollapsed = useEffectiveSidebarCollapsed();
  // Electron 仅本地模式：没有仓库时不露出「新建页面」入口与内置本语义
  const electronNoVault = isElectronHost && !activeNotebookId;

  const itemHeight = useSidebarItemHeight();
  const rowHeight = itemHeight + 1;
  const trashItemHeight = Math.max(itemHeight + 20, 48);

  const { width, isResizing, handleResizeMouseDown, handleResizePointerDown } =
    useSidebarResize({ disableResize });

  const [noticeReady, setNoticeReady] = useState(false);
  useEffect(() => {
    if (__GOOSE_LITE__ || isElectronHost || sidebarCollapsed || !window.gooseFirstRunNotice) return;
    if (window.gooseFirstRunNotice.hasSeen()) return;
    const showNotice = () => setNoticeReady(true);
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(showNotice, { timeout: 3000 });
      return () => cancelIdleCallback(id);
    }
    const timer = window.setTimeout(showNotice, 1500);
    return () => window.clearTimeout(timer);
  }, [sidebarCollapsed]);

  const [showSettings, setShowSettings] = useState(false);
  const [settingsRequestedTab, setSettingsRequestedTab] = useState<
    SettingsTab | undefined
  >(undefined);
  // 首次打开后保持挂载：保留关闭动画与设置页内的临时状态；用 ref 避免渲染期 setState 二次重渲染。
  const settingsMountedRef = useRef(false);
  if (showSettings) settingsMountedRef.current = true;
  const settingsMounted = settingsMountedRef.current;

  const handlePrefetchSettings = useCallback(() => {
    void loadSettingsDialog().catch(() => {});
  }, []);

  // 空闲时尽早预取设置页 chunk，首次打开不用等加载。
  useEffect(() => {
    const prefetch = () => void loadSettingsDialog().catch(() => {});
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(prefetch, { timeout: 600 });
      return () => cancelIdleCallback(id);
    }
    const timer = window.setTimeout(prefetch, 300);
    return () => window.clearTimeout(timer);
  }, []);
  const [currentView, setCurrentView] = useState<SidebarView>("pages");
  const [selectedTrashPageId, setSelectedTrashPageId] = useState<string | null>(
    null,
  );
  const [dragGuide, setDragGuide] = useState<SidebarDragGuideState | null>(
    null,
  );

  // 历史模式：整块侧栏主体替换为页面历史模块（隐藏笔记本 Header），
  // Footer 与 currentView/scrollAreaRef 等 state 保持，退出后页面树回到上次状态。
  const historyActivePageId = useHistoryView((s) => s.active);
  const exitHistoryView = useHistoryView((s) => s.exit);
  const inHistoryMode =
    !!historyActivePageId && historyActivePageId === activePageId;

  const sidebarRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [scrollAreaHeight, setScrollAreaHeight] = useState(0);

  const {
    renameDialogOpen,
    setRenameDialogOpen,
    renameValue,
    setRenameValue,
    renamePageId,
    closeRenameDialog,
    confirmRename,
  } = useRenameDialog();

  const handleOpenSettings = useCallback((tab?: SettingsTab) => {
    if (tab) setSettingsRequestedTab(tab);
    setShowSettings(true);
  }, []);

  useSidebarEffects({
    activePageId,
    activeNotebookId,
    currentView,
    onOpenSettings: handleOpenSettings,
  });

  const exitTrashView = useCallback(() => {
    setCurrentView((view) => (view === "trash" ? "pages" : view));
    setSelectedTrashPageId(null);
  }, []);

  const previousNotebookIdRef = useRef<string | null | undefined>(undefined);
  const resetSidebarAfterNotebookChange = useCallback(
    (options: { exitHistory: boolean }) => {
      setCurrentView("pages");
      setSelectedTrashPageId(null);
      setShowSettings(false);
      closeRenameDialog();
      if (options.exitHistory) exitHistoryView();
    },
    [closeRenameDialog, exitHistoryView],
  );

  useEffect(() => {
    const previousNotebookId = previousNotebookIdRef.current;
    previousNotebookIdRef.current = activeNotebookId;
    if (previousNotebookId === activeNotebookId) return;
    if (previousNotebookId === undefined && !isLocalFolder) return;

    resetSidebarAfterNotebookChange({
      exitHistory: inHistoryMode,
    });
  }, [
    activeNotebookId,
    inHistoryMode,
    isLocalFolder,
    resetSidebarAfterNotebookChange,
  ]);

  useEffect(() => {
    const handleWindowExit = () => {
      exitTrashView();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        exitTrashView();
      }
    };

    window.addEventListener("goose-note:plugin-out", handleWindowExit);
    window.addEventListener("goose-note:plugin-enter", handleWindowExit);
    window.addEventListener("pagehide", handleWindowExit);
    window.addEventListener("beforeunload", handleWindowExit);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("goose-note:plugin-out", handleWindowExit);
      window.removeEventListener("goose-note:plugin-enter", handleWindowExit);
      window.removeEventListener("pagehide", handleWindowExit);
      window.removeEventListener("beforeunload", handleWindowExit);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [exitTrashView]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const stage = sidebarRef.current?.closest(".workspace-stage");
    root.toggleAttribute("data-sidebar-collapsed", sidebarCollapsed);
    if (stage instanceof HTMLElement) {
      stage.toggleAttribute("data-sidebar-collapsed", sidebarCollapsed);
    }
    return () => {
      root.removeAttribute("data-sidebar-collapsed");
      if (stage instanceof HTMLElement) {
        stage.removeAttribute("data-sidebar-collapsed");
      }
    };
  }, [sidebarCollapsed]);

  useLayoutEffect(() => {
    const shell = sidebarRef.current?.closest(".workspace-shell");
    if (!(shell instanceof HTMLElement)) return;
    shell.style.setProperty(
      "--workspace-sidebar-width",
      `${sidebarCollapsed ? 0 : width}px`,
    );
  }, [sidebarCollapsed, width]);

  useEffect(() => {
    if (!scrollAreaRef.current) return;
    const updateHeight = () => {
      const element = scrollAreaRef.current;
      if (!element || element.hidden) return;
      const height = element.clientHeight ?? 0;
      setScrollAreaHeight((prev) => (prev === height ? prev : height));
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(scrollAreaRef.current);
    return () => observer.disconnect();
  }, [currentView]);

  const handleCreatePage = useCallback(() => {
    if (!activeNotebookId) return;
    closeNotebookAiIfFullscreen();
    const basePageId = selectedPageId ?? activePageId;
    const basePage = basePageId ? getPage(basePageId) : undefined;
    const siblingParentId =
      basePage && basePage.workspaceId === activeNotebookId
        ? basePage.parentId
        : undefined;
    if (isLocalFolder) {
      void createLocalPage(siblingParentId, activeNotebookId).then((id) => {
      });
      return;
    }
    const newPageId = createPage(siblingParentId, activeNotebookId);
    if (newPageId) {
    }
    openInCurrentTab(newPageId);
    if (siblingParentId) setExpandPageId(newPageId);
  }, [
    activeNotebookId,
    activePageId,
    createLocalPage,
    createPage,
    getPage,
    isLocalFolder,
    openInCurrentTab,
    selectedPageId,
    setExpandPageId,
  ]);

  const handleSearch = useCallback(() => {
    window.dispatchEvent(new CustomEvent("goose-note:open-search"));
  }, []);

  const handleSwitchToPages = useCallback(() => {
    if (currentView === "pages" && activeNotebookId) {
      setExpanded(activeNotebookId, []);
    } else {
      setCurrentView("pages");
    }
  }, [activeNotebookId, currentView, setExpanded]);

  const handleSwitchToOutline = useCallback(() => {
    closeNotebookAiIfFullscreen();
    setCurrentView("outline");
  }, []);

  const handleOpenPinnedPage = useCallback(() => {
    setCurrentView("pages");
    setShowSettings(false);
  }, []);

  const handleSwitchToTrash = useCallback(() => {
    // 再点一次回收箱图标即返回页面视图（回收箱视图隐藏了页面/大纲分区头，
    // 没有别的返回入口，靠这个图标做开关，避免卡在回收箱里出不来）。
    if (currentView === "trash") {
      setCurrentView("pages");
      setSelectedTrashPageId(null);
      return;
    }
    if (inHistoryMode) exitHistoryView();
    closeNotebookAiIfFullscreen();
    setCurrentView("trash");
    setShowSettings(false);
    setSelectedTrashPageId(null);
    setActivePage(null);
  }, [currentView, exitHistoryView, inHistoryMode, setActivePage]);

  const handleOpenSettingsFromFooter = useCallback(() => {
    if (inHistoryMode) exitHistoryView();
    setShowSettings(true);
  }, [exitHistoryView, inHistoryMode]);

  return (
    <div
      ref={sidebarRef}
      className={cn(
        "pb-0 bg-[hsl(var(--goose-shell-bg))] h-full flex flex-col relative group/sidebar",
        "transition-[opacity,transform] duration-120 ease-[cubic-bezier(0.16,1,0.3,1)]",
        sidebarCollapsed && "pointer-events-none",
        className,
      )}
      style={{
        width: sidebarCollapsed ? 0 : width,
        minWidth: sidebarCollapsed ? 0 : undefined,
        opacity: sidebarCollapsed ? 0 : 1,
        transform: sidebarCollapsed ? "translateX(-8px)" : "translateX(0)",
        overflow: sidebarCollapsed ? "hidden" : "visible",
      }}
      aria-hidden={sidebarCollapsed}
    >
      {!disableResize && !sidebarCollapsed && (
        <SidebarResizeEdge
          isResizing={isResizing}
          onMouseDown={handleResizeMouseDown}
          onPointerDown={handleResizePointerDown}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden rounded-[inherit]">
        {inHistoryMode ? (
          // 历史模式：整块侧栏主体交给页面历史模块，不露出笔记本切换器。
          <HistoryVersionList />
        ) : (
          <>
            <SidebarHeader
              dragGuide={dragGuide}
              selectedPageId={selectedPageId}
              onOpenPinnedPage={handleOpenPinnedPage}
            />

            {currentView === "trash" ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                <TrashList
                  showHeader={false}
                  itemHeight={trashItemHeight}
                  selectedPageId={selectedTrashPageId}
                  onSelectPage={setSelectedTrashPageId}
                />
              </div>
            ) : null}
            <div
              className={cn(
                "flex min-h-0 flex-1 flex-col",
                currentView === "trash" && "hidden",
              )}
              hidden={currentView === "trash"}
            >
                <FavoritesSection
                  width={width}
                  rowHeight={rowHeight}
                  itemHeight={itemHeight}
                  onCreatePage={handleCreatePage}
                />

                <div className="flex-1 min-h-0 flex flex-col">
                  <div className="mt-1 shrink-0">
                    <SidebarSectionHeader
                      title={
                        isLocalFolder ? "本地" : electronNoVault ? "仓库" : "页面"
                      }
                      onSearch={handleSearch}
                      onCreate={electronNoVault ? undefined : handleCreatePage}
                      createTitle={isLocalFolder ? "新建文件" : "新建页面"}
                      view={currentView === "outline" ? "outline" : "pages"}
                      onSwitchToPages={handleSwitchToPages}
                      onSwitchToOutline={handleSwitchToOutline}
                    />
                  </div>
                  <div
                    ref={scrollAreaRef}
                    hidden={currentView !== "pages"}
                    className={cn(
                      "pl-0 flex-1 min-h-0 flex flex-col",
                      currentView !== "pages" && "hidden",
                    )}
                    data-sidebar-page-list=""
                  >
                    <SidebarMainTree
                      activeNotebookId={activeNotebookId}
                      selectedPageId={selectedPageId}
                      width={width}
                      rowHeight={rowHeight}
                      itemHeight={itemHeight}
                      viewportHeight={scrollAreaHeight}
                    />
                  </div>
                  <div
                    hidden={currentView !== "outline"}
                    className={cn(
                      "flex-1 min-h-0 overflow-hidden pl-0 pr-2",
                      currentView !== "outline" && "hidden",
                    )}
                  >
                    <SidebarOutline
                      enabled={currentView === "outline" && !sidebarCollapsed}
                      editorRef={editorRef}
                      scrollContainerRef={scrollContainerRef}
                      pageId={activePageId}
                    />
                  </div>
                </div>
            </div>
          </>
        )}
      </div>

      <SidebarFooter
        currentView={currentView}
        isSettingsOpen={showSettings}
        hideTrash={isLocalFolder}
        onSwitchToTrash={handleSwitchToTrash}
        onOpenSettings={handleOpenSettingsFromFooter}
        onPrefetchSettings={handlePrefetchSettings}
      />

      {noticeReady && !__GOOSE_LITE__ && !isElectronHost ? (
        <Suspense fallback={null}>
          <ThinklyFirstRunNotice hidden={sidebarCollapsed} />
        </Suspense>
      ) : null}

      <SidebarRenameDialog
        open={renameDialogOpen}
        onOpenChange={(open) => {
          setRenameDialogOpen(open);
        }}
        renamePageId={renamePageId}
        renameValue={renameValue}
        onRenameValueChange={setRenameValue}
        isLocalFolder={isLocalFolder}
        onConfirm={() => {
          void confirmRename();
        }}
      />

      {settingsMounted ? (
        <Suspense fallback={null}>
          <SettingsDialog
            open={showSettings}
            onOpenChange={setShowSettings}
            initialTab={settingsRequestedTab}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
