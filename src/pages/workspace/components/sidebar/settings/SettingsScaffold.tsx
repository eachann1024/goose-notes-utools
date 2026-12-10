import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Settings as SettingsIcon, X } from "lucide-react";
import type { SettingsTab, SettingsTabConfig } from "./types";

interface SettingsScaffoldProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  onClose: () => void;
  tabs: SettingsTabConfig[];
  children: ReactNode;
  feedbackBanner?: ReactNode;
  appsBanner?: ReactNode;
}

export function SettingsScaffold({
  activeTab,
  onTabChange,
  onClose,
  tabs,
  children,
  feedbackBanner,
  appsBanner,
}: SettingsScaffoldProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionsRef = useRef<Partial<Record<SettingsTab, number>>>({});
  const previousActiveTabRef = useRef<SettingsTab>(activeTab);

  useLayoutEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    const previousActiveTab = previousActiveTabRef.current;

    if (!scrollContainer || previousActiveTab === activeTab) return;

    scrollPositionsRef.current[previousActiveTab] = scrollContainer.scrollTop;
    scrollContainer.scrollTop = scrollPositionsRef.current[activeTab] ?? 0;
    previousActiveTabRef.current = activeTab;
  }, [activeTab]);

  const handleTabChange = (tab: SettingsTab) => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollPositionsRef.current[activeTab] = scrollContainer.scrollTop;
    }

    onTabChange(tab);
  };

  const handleScroll = () => {
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollPositionsRef.current[activeTab] = scrollContainer.scrollTop;
    }
  };

  return (
    <div className="workspace-shell flex h-full flex-col bg-[hsl(var(--goose-shell-bg))] text-foreground">
      <div className="flex h-[52px] w-full shrink-0 items-center justify-between gap-8 border-b border-[var(--goose-divider-subtle)] bg-[var(--goose-settings-header-bg)] px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--goose-surface-hover)] text-foreground">
            <SettingsIcon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <h1 className="truncate text-[15px] font-semibold leading-none tracking-[-0.01em] text-foreground">
            设置
          </h1>
        </div>
        <button
          type="button"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-interactive-hover)] hover:text-foreground"
          aria-label="关闭"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3 md:flex-row">
        <aside className="flex w-full shrink-0 flex-col py-1 md:w-[224px]">
          <nav
            aria-label="设置分类"
            className="flex gap-1 overflow-x-auto md:block md:flex-1 md:space-y-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "flex h-auto w-auto shrink-0 cursor-pointer items-center justify-start gap-2.5 rounded-[10px] px-3 py-2.5 text-[14px] transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full",
                    isSelected
                      ? "bg-[var(--goose-interactive-selected)] font-medium text-[var(--goose-interactive-selected-fg)]"
                      : "font-normal text-muted-foreground hover:bg-[var(--goose-interactive-hover)] hover:text-foreground",
                  )}
                >
                  <Icon
                    className="h-4 w-4 shrink-0"
                    strokeWidth={isSelected ? 1.85 : 1.75}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {feedbackBanner || appsBanner ? (
            <div className="mt-3 space-y-3">
              {feedbackBanner}
              {appsBanner}
            </div>
          ) : null}
        </aside>

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-[16px] bg-[hsl(var(--goose-editor-bg))] shadow-[var(--goose-main-sheet-shadow)]">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="h-full overflow-y-auto px-5 pt-5 pb-8 md:px-9 md:pt-6"
          >
            <div className="mx-auto w-full max-w-[740px]">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
