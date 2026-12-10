import { Search, Plus, FolderOpen, type LucideIcon } from "lucide-react";
import { usePages } from "@/stores/usePages";
import { useNotebooks } from "@/stores/useNotebooks";
import {
  useEffect,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "@/components/ui/sonner";
import { getPageTitle } from "@/components/editor/utils/page-title";
import { requestPageTitleFocus } from "@/lib/page-title-focus";
import { DEFAULT_NOTEBOOK } from "@/stores/useNotebooks";
import { cn } from "@/lib/utils";
import { dialogs } from "@/lib/utools/dialogs";
import { useTabs } from "@/stores/useTabs";
import { useSettings } from "@/stores/useSettings";
import { effectiveSingleTabMode } from "@/lib/tabMode";

const isEmptyContent = (
  content:
    | {
        type?: string;
        content?: Array<{
          type?: string;
          content?: unknown[];
        }>;
      }
    | null
    | undefined,
) => {
  if (!content || content.type !== "doc") return true;
  if (!content.content || content.content.length === 0) return true;
  if (content.content.length === 1) {
    const first = content.content[0];
    if (
      first.type === "paragraph" &&
      (!first.content || first.content.length === 0)
    ) {
      return true;
    }
  }
  return false;
};

function AiFlowSparklesIcon({ paused }: { paused: boolean }) {
  const rawId = useId();
  const gradientId = `ai-stroke-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (reducedMotion || paused) {
      svg.pauseAnimations?.();
    } else {
      svg.unpauseAnimations?.();
    }
  }, [paused, reducedMotion]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="2"
          y1="2"
          x2="22"
          y2="22"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#6366f1">
            <animate
              attributeName="stop-color"
              values="#6366f1;#22b892;#f59e42;#6366f1"
              dur="6s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="0.5" stopColor="#22b892">
            <animate
              attributeName="stop-color"
              values="#22b892;#f59e42;#6366f1;#22b892"
              dur="6s"
              repeatCount="indefinite"
            />
          </stop>
          <stop offset="1" stopColor="#f59e42">
            <animate
              attributeName="stop-color"
              values="#f59e42;#6366f1;#22b892;#f59e42"
              dur="6s"
              repeatCount="indefinite"
            />
          </stop>
          <animateTransform
            attributeName="gradientTransform"
            type="rotate"
            values="0 12 12;360 12 12"
            dur="9s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>
      <path
        stroke={`url(#${gradientId})`}
        d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
      />
      <g stroke={`url(#${gradientId})`}>
        <path d="M20 3v4" />
        <path d="M22 5h-4" />
        <animate
          attributeName="opacity"
          values="1;0.25;1"
          dur="2.4s"
          repeatCount="indefinite"
        />
      </g>
    </svg>
  );
}

export function PageEmptyState() {
  const createPage = usePages((s) => s.createPage);
  const createLocalPage = usePages((s) => s.createLocalPage);
  const loadLocalFolderPages = usePages((s) => s.loadLocalFolderPages);
  const activeNotebookId = useNotebooks((s) => s.activeNotebookId);
  const isLocalFolder = useNotebooks((s) =>
    s.activeNotebookId
      ? s.notebooks[s.activeNotebookId]?.source === "local-folder"
      : false,
  );
  const createNotebook = useNotebooks((s) => s.createNotebook);
  const setActiveNotebook = useNotebooks((s) => s.setActiveNotebook);
  const createLocalFolderNotebook = useNotebooks(
    (s) => s.createLocalFolderNotebook,
  );
  const openInCurrentTab = useTabs((state) => state.openInCurrentTab);
  const aiEnabled = useSettings((s) => s.ai.enabled);
  const [paused, setPaused] = useState(() => document.hidden);

  const activateOrCreatePage = useCallback(async (
    source: "sidebar" | "shortcut" = "sidebar",
  ) => {
    const notebooks = useNotebooks.getState().notebooks;
    // 如果没有活跃笔记本，创建一个默认笔记本
    let notebookId = activeNotebookId;
    if (!notebookId) {
      const notebookIds = Object.keys(notebooks);
      if (notebookIds.length === 0) {
        notebookId = createNotebook("我的笔记");
        toast.success("已自动创建笔记本");
      } else {
        notebookId = notebookIds[0];
        setActiveNotebook(notebookId);
      }
    }

    const notebook = notebookId ? notebooks[notebookId] : undefined;
    const isTargetLocalFolder = notebook?.source === "local-folder";

    if (isTargetLocalFolder) {
      const localPageId = await createLocalPage(undefined, notebookId || undefined);
      if (localPageId) {
        openInCurrentTab(localPageId);
      }
      return localPageId;
    }

    const matchWorkspaceId = notebookId || DEFAULT_NOTEBOOK;
    const pages = usePages.getState().pages;
    const existingBlankPage = Object.values(pages).find((p) => {
      const matchWorkspace = p.workspaceId === matchWorkspaceId;
      const notTrashed = !p.trashedAt;
      const title = getPageTitle(p);
      const isBlankTitle = !title || title === "无标题" || title.trim() === "";
      const isBlankContent = isEmptyContent(p.content);
      return matchWorkspace && notTrashed && isBlankTitle && isBlankContent;
    });

    if (existingBlankPage) {
      openInCurrentTab(existingBlankPage.id);
      requestPageTitleFocus(existingBlankPage.id);
      if (!effectiveSingleTabMode()) {
        window.setTimeout(() => {
          window.dispatchEvent(
            new CustomEvent("goose-note:focus-editor-start"),
          );
        }, 100);
      }
      return existingBlankPage.id;
    }

    const newPageId = createPage(undefined, matchWorkspaceId);
    if (newPageId) {
    }
    openInCurrentTab(newPageId);
    return newPageId;
  }, [
    activeNotebookId,
    createNotebook,
    setActiveNotebook,
    createLocalPage,
    openInCurrentTab,
    createPage,
  ]);

  const onCreatePage = useCallback(async () => {
    await activateOrCreatePage("sidebar");
  }, [activateOrCreatePage]);

  const onCreatePageByShortcut = useCallback(async () => {
    await activateOrCreatePage("shortcut");
  }, [activateOrCreatePage]);

  const onSearch = useCallback(() => {
    window.dispatchEvent(new CustomEvent("goose-note:open-search"));
  }, []);

  const onOpenAi = useCallback(() => {
    window.dispatchEvent(new CustomEvent("goose-note:open-ai-panel"));
  }, []);

  const onOpenLocalFolder = useCallback(async () => {
    try {
      const path = await dialogs.selectDirectory();
      if (path) {
        const folderName = path.split(/[\\/]/).pop() || "Unknown";
        const notebookId = createLocalFolderNotebook(folderName, path);
        await loadLocalFolderPages(notebookId, path, { showWelcome: true });
      }
    } catch (e) {
      console.error(e);
      toast.error("打开文件夹失败: " + String(e));
    }
  }, [createLocalFolderNotebook, loadLocalFolderPages]);

  // 全局快捷键监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+Option+P: 新建页面
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.key === "p") {
        e.preventDefault();
        void onCreatePageByShortcut();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCreatePageByShortcut]);

  useEffect(() => {
    const syncPaused = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", syncPaused);
    return () => document.removeEventListener("visibilitychange", syncPaused);
  }, []);

  const actions = useMemo(() => {
    const list: Array<{
      key: string;
      title: string;
      description: string;
      onClick: () => void | Promise<void>;
      icon?: LucideIcon;
      variant?: "default" | "ai";
    }> = [];

    list.push({
      key: "create-page",
      icon: Plus,
      title: isLocalFolder ? "新建文件" : "新建页面",
      description: isLocalFolder
        ? "在当前文件夹创建 Markdown 文件"
        : "创建一个空白页面开始记录",
      onClick: onCreatePage,
    });

    list.push({
      key: "open-folder",
      icon: FolderOpen,
      title: "打开本地文件夹",
      description: "批量管理 Markdown 笔记",
      onClick: onOpenLocalFolder,
    });

    if (aiEnabled) {
      list.push({
        key: "ai",
        title: "AI",
        description: "整理、续写、检索与可视化笔记",
        onClick: onOpenAi,
        variant: "ai",
      });
    }

    list.push({
      key: "search",
      icon: Search,
      title: "搜索内容",
      description: "快速查找已记录的内容",
      onClick: onSearch,
    });

    return list;
  }, [
    aiEnabled,
    isLocalFolder,
    onCreatePage,
    onOpenLocalFolder,
    onOpenAi,
    onSearch,
  ]);

  return (
    <div
      className="relative h-full overflow-y-auto bg-[hsl(var(--goose-editor-bg))] px-6 py-8 sm:px-10"
      data-paused={paused ? "true" : "false"}
    >
      <div className="flex min-h-full flex-col items-center justify-center pb-10">
        <div
          className={cn(
            "w-full",
            aiEnabled ? "max-w-[680px]" : "max-w-[780px]",
          )}
        >
          {/* 标题 */}
          <div className="mb-9 text-center">
            <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-foreground">
              准备好记录想法了吗？
            </h1>
            <p className="mt-2.5 text-[14px] text-muted-foreground">
              {isLocalFolder
                ? "点击左侧侧边栏新建文件，或选择现有文件开始记录"
                : "点击左侧侧边栏新建页面，或选择现有页面开始记录"}
            </p>
          </div>

          {/* 入口卡片：统一白底托、同线宽、同悬停规则；AI 仅多一层流动三色描边 */}
          <div
            className={cn(
              "grid grid-cols-1 gap-4",
              aiEnabled ? "min-[520px]:grid-cols-2" : "min-[520px]:grid-cols-3",
            )}
          >
            {actions.map((action) => {
              const Icon = action.icon;
              const isAi = action.variant === "ai";
              return (
                <button
                  key={action.key}
                  onClick={() => {
                    void action.onClick();
                  }}
                  type="button"
                  className="group flex cursor-pointer flex-col items-start rounded-[14px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] p-6 text-left transition-[background-color,border-color,box-shadow] duration-150 hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)] hover:shadow-[var(--goose-clay-card-hover-shadow)] active:bg-[var(--goose-clay-card-active-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-foreground/75 shadow-[var(--goose-icon-well-shadow)] transition-colors duration-150 group-hover:border-[var(--goose-interactive-selected)] group-hover:text-[var(--goose-interactive-selected-fg)]">
                    {isAi ? (
                      <AiFlowSparklesIcon paused={paused} />
                    ) : Icon ? (
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    ) : null}
                  </span>
                  <span className="text-[16px] font-semibold text-foreground transition-colors duration-150 group-hover:text-[var(--goose-interactive-selected-fg)]">
                    {action.title}
                  </span>
                  <span className="mt-1.5 text-[13px] leading-[1.5] text-muted-foreground">
                    {action.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
