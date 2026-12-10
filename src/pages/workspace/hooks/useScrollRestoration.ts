import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/** 按 page 记住滚动位置，跨 pane 实例共享，避免切格时用错容器。 */
const pageScrollPositions: Record<string, number> = {};

export function useScrollRestoration(
  pageId: string | null | undefined,
  externalRef?: RefObject<HTMLDivElement | null>,
) {
  const internalRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = externalRef ?? internalRef;

  // 每个容器自己上报：滚动中、卸监听（blur / 换页 / unmount）时写入对应 pageId。
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !pageId) return;

    const handleScroll = () => {
      pageScrollPositions[pageId] = container.scrollTop;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      pageScrollPositions[pageId] = container.scrollTop;
      container.removeEventListener("scroll", handleScroll);
    };
  }, [pageId, scrollContainerRef]);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!pageId || !container) return;

    const savedTop = pageScrollPositions[pageId];
    const targetTop = typeof savedTop === "number" ? savedTop : 0;

    // 绘制前同步归位，避免切页首帧先闪出旧滚动位置再跳回目标位置。
    container.scrollTop = targetTop;

    if (targetTop <= 0) return;

    let cancelled = false;
    const cancelOnUserScroll = () => {
      cancelled = true;
    };
    container.addEventListener("wheel", cancelOnUserScroll, {
      passive: true,
      once: true,
    });
    container.addEventListener("touchstart", cancelOnUserScroll, {
      passive: true,
      once: true,
    });

    const frame = window.requestAnimationFrame(() => {
      if (cancelled) return;
      const currentContainer = scrollContainerRef.current;
      if (!currentContainer) return;
      if (Math.abs(currentContainer.scrollTop - targetTop) > 1) {
        currentContainer.scrollTop = targetTop;
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      container.removeEventListener("wheel", cancelOnUserScroll);
      container.removeEventListener("touchstart", cancelOnUserScroll);
    };
  }, [pageId, scrollContainerRef]);

  return scrollContainerRef;
}
