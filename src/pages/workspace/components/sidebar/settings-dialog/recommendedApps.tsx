import * as LucideIcons from "lucide-react";
import { HostAdapter } from "@/lib/host/adapter";
import { BLOCK_APP } from "./configuration";

const handleOpenBlock = () => {
  HostAdapter.openUrl(BLOCK_APP.url, false);
};

export function renderRecommendedAppsBanner({
  appsBannerVisible,
  handleCloseAppsBanner,
}: {
  appsBannerVisible: boolean;
  handleCloseAppsBanner: () => void;
}) {
  return appsBannerVisible ? (
    <section
      aria-label="Block 推荐"
      className="relative flex flex-col gap-2.5 rounded-[12px] bg-[hsl(var(--goose-editor-bg))] p-3 text-card-foreground shadow-[var(--goose-main-sheet-shadow)]"
    >
      <button
        type="button"
        onClick={handleCloseAppsBanner}
        className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground/70 transition-colors hover:bg-[var(--goose-icon-chip-on-selected)] hover:text-[var(--goose-interactive-selected-fg)] dark:hover:bg-[var(--goose-interactive-hover)]"
        aria-label="关闭推荐"
      >
        <LucideIcons.X className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={handleOpenBlock}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] border-0 bg-transparent p-0 text-left outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={BLOCK_APP.icon}
          alt=""
          className="h-8 w-8 shrink-0 rounded-[8px] object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate pr-4 text-[13px] font-semibold leading-[18px] text-foreground">
            鹅的笔记 完全体
          </span>
          <span className="truncate text-xs leading-[16px] text-muted-foreground">
            小鹅也梳上背头啦
          </span>
        </div>
      </button>

      <div className="flex flex-col gap-1 rounded-[8px] bg-[var(--goose-clay-card-bg)] px-2.5 py-2">
        {[
          ["瞬间打开", "24.5 ms"],
          ["内存", "117 MB"],
          ["体积", "27 MB"],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between text-xs leading-[18px]">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-semibold tabular-nums text-[#4a7be6] dark:text-[#6b9dff]">{value}</span>
          </div>
        ))}
      </div>

      <p className="m-0 text-xs leading-[18px] text-muted-foreground">
        10 万块文档即开即写，依然免费
      </p>

      <button
        type="button"
        onClick={handleOpenBlock}
        className="flex h-8 w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#4a7be6] text-xs font-medium text-white transition-colors hover:bg-[#3563c9] active:bg-[#2c53a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        去看看
      </button>
    </section>
  ) : null;
}
