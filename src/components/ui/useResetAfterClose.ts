import { useEffect, useRef } from "react";

/** 弹层退场动画最长时长（含余量），见 index.css 中 modal/popover 的 exiting 时长。 */
const EXIT_SETTLE_MS = 240;

/**
 * 弹层关闭后等退场动画播完再重置内部状态。
 * 关闭当帧就清空会让淡出中的弹层内容跳变 / 缩成一条，看起来像闪了一下。
 */
export function useResetAfterClose(open: boolean, reset: () => void) {
  const resetRef = useRef(reset);
  useEffect(() => {
    resetRef.current = reset;
  });
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => resetRef.current(), EXIT_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);
}
