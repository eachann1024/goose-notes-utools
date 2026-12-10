import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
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
  badgeTabIds?: Partial<Record<SettingsTab, boolean>>;
  contentLayout?: "scroll" | "fill";
}

export function SettingsScaffold({
  activeTab,
  onTabChange,
  onClose,
  tabs,
  children,
  feedbackBanner,
  appsBanner,
  badgeTabIds,
  contentLayout = "scroll",
}: SettingsScaffoldProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<SettingsTab, HTMLButtonElement | null>>>({});
  const scrollPositionsRef = useRef<Partial<Record<SettingsTab, number>>>({});
  const previousActiveTabRef = useRef<SettingsTab>(activeTab);
  const previousLayoutRef = useRef<"scroll" | "fill">(contentLayout);

  useEffect(() => {
    tabButtonRefs.current[activeTab]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    const previousActiveTab = previousActiveTabRef.current;
    const previousLayout = previousLayoutRef.current;

    if (previousActiveTab === activeTab && previousLayout === contentLayout) {
      return;
    }

    if (
      previousLayout === "scroll" &&
      contentLayout === "scroll" &&
      scrollContainer
    ) {
      scrollPositionsRef.current[previousActiveTab] = scrollContainer.scrollTop;
    }

    if (contentLayout === "scroll" && scrollContainer) {
      scrollContainer.scrollTop = scrollPositionsRef.current[activeTab] ?? 0;
    }

    previousActiveTabRef.current = activeTab;
    previousLayoutRef.current = contentLayout;
  }, [activeTab, contentLayout]);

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
      <div className="flex h-[44px] w-full shrink-0 items-center justify-between gap-8 border-b border-[var(--goose-divider-subtle)] bg-[var(--goose-settings-header-bg)] px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] bg-[var(--goose-surface-hover)] text-foreground">
            <SettingsIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
          <h1 className="truncate text-[14px] font-semibold leading-none tracking-[-0.01em] text-foreground">
            设置
          </h1>
        </div>
        <button
          type="button"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-interactive-hover)] hover:text-foreground"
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
            className="flex flex-wrap gap-1 md:block md:flex-1 md:space-y-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              const hasBadge = Boolean(badgeTabIds?.[tab.id]);
              return (
                <Fragment key={tab.id}>
                  {tab.dividerBefore ? (
                    <div className="my-2 hidden border-t border-[var(--goose-divider-subtle)] md:block" />
                  ) : null}
                  <button
                    ref={(node) => {
                      tabButtonRefs.current[tab.id] = node;
                    }}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      "flex h-auto w-auto shrink-0 cursor-pointer items-center justify-start gap-1 whitespace-nowrap rounded-[9px] px-2 py-1.5 text-[12.5px] transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-full md:gap-2.5 md:rounded-[10px] md:px-3 md:py-2.5 md:text-[14px]",
                      isSelected
                        ? "bg-[var(--goose-interactive-selected)] font-medium text-[var(--goose-interactive-selected-fg)]"
                        : "font-normal text-muted-foreground hover:bg-[var(--goose-interactive-hover)] hover:text-foreground",
                    )}
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4"
                      strokeWidth={isSelected ? 1.85 : 1.75}
                    />
                    <span>{tab.label}</span>
                    {hasBadge ? (
                      <span
                        className="ml-0.5 h-2 w-2 shrink-0 rounded-full bg-[var(--goose-color-danger)] md:ml-auto"
                        aria-hidden
                      />
                    ) : null}
                  </button>
                </Fragment>
              );
            })}
          </nav>

          {feedbackBanner || appsBanner ? (
            <div className="mt-3 hidden space-y-3 md:block">
              {feedbackBanner}
              {appsBanner}
            </div>
          ) : null}
        </aside>

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-[16px] bg-[hsl(var(--goose-editor-bg))] shadow-[var(--goose-main-sheet-shadow)]">
          {contentLayout === "fill" ? (
            <div className="flex h-full min-h-0 flex-col overflow-hidden">
              {children}
            </div>
          ) : (
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="h-full overflow-y-auto px-5 pt-5 pb-8 md:px-9 md:pt-6"
            >
              <div className="mx-auto w-full max-w-[740px]">{children}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
