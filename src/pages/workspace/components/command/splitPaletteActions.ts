import {
  closePaneOrTab,
  splitDown,
  splitRight,
  toggleZoom,
} from "@/lib/editor-split/commands";

export type SplitPaletteAction = {
  id: "split-right" | "split-down" | "split-zoom" | "split-close";
  label: string;
  keywords: string;
  shortcutId: "splitRight" | "splitDown" | "splitZoom" | "closeSplitPane";
  run: () => void;
};

/**
 * 命令面板分屏动作。uTools 插件不提供分屏，返回空列表。
 */
export const SPLIT_PALETTE_ACTIONS: SplitPaletteAction[] = [
  {
    id: "split-right",
    label: "向右分屏",
    keywords: "分屏 向右 split right pane",
    shortcutId: "splitRight",
    run: () => {
      void splitRight();
    },
  },
  {
    id: "split-down",
    label: "向下分屏",
    keywords: "分屏 向下 split down pane",
    shortcutId: "splitDown",
    run: () => {
      void splitDown();
    },
  },
  {
    id: "split-zoom",
    label: "最大化格",
    keywords: "分屏 最大化 格 zoom pane",
    shortcutId: "splitZoom",
    run: toggleZoom,
  },
  {
    id: "split-close",
    label: "关闭分屏格",
    keywords: "关闭 关格 分屏 close pane",
    shortcutId: "closeSplitPane",
    run: () => {
      closePaneOrTab();
    },
  },
];

export function matchingSplitPaletteActions(
  _query: string,
): SplitPaletteAction[] {
  return [];
}

export function splitPaletteItemValue(action: SplitPaletteAction): string {
  return `split-action-${action.id}`;
}
