import { useEffect, useState } from "react";
import * as LucideIcons from "lucide-react";
import { HostAdapter } from "@/lib/host/adapter";
import { BLOCK_APP } from "./configuration";

const handleOpenBlock = () => {
  HostAdapter.openUrl(BLOCK_APP.url, false);
};

type BannerVariant =
  | { id: string; subtitle: string; stats: [string, string][] }
  | { id: string; subtitle: string; points: string[] };

const BANNER_VARIANTS: BannerVariant[] = [
  {
    id: "speed",
    subtitle: "小鹅也梳上背头啦",
    stats: [
      ["打开", "24.5 毫秒"],
      ["内存", "117 MB"],
      ["体积", "27 MB"],
    ],
  },
  {
    id: "local",
    subtitle: "笔记就是 .md 文件",
    points: ["直接存在你的电脑里", "免登录，断网照常写", "换软件也能打开"],
  },
  {
    id: "quicknote",
    subtitle: "⌥N 呼出速记小窗",
    points: ["3 张桌面便签随手记", "一键存成正式笔记", "改稿自动留底可找回"],
  },
  {
    id: "ai",
    subtitle: "AI 改稿先看对比",
    points: ["点确认才写入正文", "可接本机 Claude Code", "13 款纸面一键导出"],
  },
  {
    id: "free",
    subtitle: "开源并免费",
    points: ["Mac / Win / Linux", "Apache 2.0 协议", "不用注册登录"],
  },
];

const ROTATE_INTERVAL_MS = 4000;

/** 随机挑一个与当前不同的版本 */
function pickRandomIndex(current = -1) {
  if (BANNER_VARIANTS.length < 2) return 0;
  let next = current;
  while (next === current) {
    next = Math.floor(Math.random() * BANNER_VARIANTS.length);
  }
  return next;
}

function RecommendedAppsBanner({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(() => pickRandomIndex());
  const [paused, setPaused] = useState(false);
  const variant = BANNER_VARIANTS[index];

  // 文案随机轮播，鼠标停在卡片上时暂停
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setIndex((current) => pickRandomIndex(current)),
      ROTATE_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-label="鹅的笔记 完全体 推荐"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex w-full min-w-0 flex-col gap-2 overflow-hidden rounded-[12px] bg-[hsl(var(--goose-editor-bg))] p-2.5 text-card-foreground shadow-[var(--goose-main-sheet-shadow)]"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-1 top-1 inline-flex h-5 w-5 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-[var(--goose-interactive-hover)] hover:text-foreground"
        aria-label="关闭推荐"
      >
        <LucideIcons.X className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={handleOpenBlock}
        className="flex w-full min-w-0 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 pr-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img
          src={BLOCK_APP.icon}
          alt=""
          className="h-7 w-7 shrink-0 rounded-[7px] object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[12.5px] font-semibold leading-[17px] text-foreground">
            鹅的笔记{" "}
            <span className="bg-[linear-gradient(90deg,#ff6b6b,#f7b733,#4ade80,#38bdf8,#a78bfa,#f472b6,#ff6b6b)] bg-[length:200%_auto] bg-clip-text text-transparent animate-[goose-rainbow-flow_3s_linear_infinite] motion-reduce:animate-none">
              完全体
            </span>
          </span>
          <span
            key={variant.id}
            className="truncate text-[11.5px] leading-[16px] text-muted-foreground animate-in fade-in duration-300"
          >
            {variant.subtitle}
          </span>
        </div>
      </button>

      <div
        key={variant.id}
        className="flex min-w-0 flex-col gap-0.5 rounded-[8px] bg-[var(--goose-clay-card-bg)] px-2 py-1.5 animate-in fade-in slide-in-from-bottom-1 duration-300"
      >
        {"stats" in variant
          ? variant.stats.map(([label, value]) => (
              <div
                key={label}
                className="flex min-w-0 items-center justify-between gap-2 text-[11.5px] leading-[18px]"
              >
                <span className="truncate text-muted-foreground">{label}</span>
                <span className="shrink-0 font-semibold tabular-nums text-[#4a7be6] dark:text-[#6b9dff]">
                  {value}
                </span>
              </div>
            ))
          : variant.points.map((point) => (
              <div
                key={point}
                className="flex min-w-0 items-center gap-1.5 text-[11.5px] leading-[18px] text-foreground/80"
              >
                <LucideIcons.Check
                  className="h-3 w-3 shrink-0 text-[#4a7be6] dark:text-[#6b9dff]"
                  strokeWidth={2.25}
                />
                <span className="truncate">{point}</span>
              </div>
            ))}
      </div>

      <button
        type="button"
        onClick={handleOpenBlock}
        className="group flex h-7 w-full cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#4a7be6] text-xs font-medium text-white transition-colors hover:bg-[#3563c9] active:bg-[#2c53a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        去瞅瞅
        <LucideIcons.ArrowRight
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:animate-[goose-arrow-nudge_0.8s_ease-in-out_infinite] motion-reduce:group-hover:animate-none"
          strokeWidth={2.25}
        />
      </button>
    </section>
  );
}

export function renderRecommendedAppsBanner({
  appsBannerVisible,
  handleCloseAppsBanner,
}: {
  appsBannerVisible: boolean;
  handleCloseAppsBanner: () => void;
}) {
  return appsBannerVisible ? (
    <RecommendedAppsBanner onClose={handleCloseAppsBanner} />
  ) : null;
}
