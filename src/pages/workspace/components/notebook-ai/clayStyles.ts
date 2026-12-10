/**
 * Notebook AI 软陶（Soft Clay）样式常量。
 * 统一使用 src/index.css 中的实色/rgba token，兼容 Electron 旧内核。
 */

/** 工具栏与操作图标按钮：悬停暖灰零延迟，展开态跟随强调色 */
export const AI_ICON_BTN_CLASS =
  "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] disabled:pointer-events-none disabled:opacity-45 data-[state=open]:bg-[var(--goose-interactive-selected)] data-[state=open]:text-[var(--goose-interactive-selected-fg)]";

/** 软陶弹层外框 */
export const AI_POPOVER_SURFACE_CLASS =
  "rounded-[14px] border-[var(--goose-menu-ring)]";

/** 弹层列表项（未选中 / 选中） */
export const AI_MENU_ITEM_CLASS =
  "flex w-full cursor-pointer items-center gap-2 rounded-[9px] px-2.5 py-1.5 text-left text-[13px] text-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)]";

export const AI_MENU_ITEM_SELECTED_CLASS =
  "bg-[var(--goose-interactive-selected)] font-medium text-[var(--goose-interactive-selected-fg)] hover:bg-[var(--goose-interactive-selected)] hover:text-[var(--goose-interactive-selected-fg)]";

/** 白底图标小托盘（中 / 小） */
export const AI_ICON_WELL_LG_CLASS =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)]";

export const AI_ICON_WELL_MD_CLASS =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)]";

export const AI_ICON_WELL_SM_CLASS =
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)]";

/** 产物卡片外壳（图表 / 图形 / 表格 / SVG），覆盖旧 notebook-ai.css 半透明边框 */
export const AI_ARTIFACT_CARD_CLASS =
  "!rounded-[14px] !border !border-[var(--goose-clay-card-border)] !bg-[var(--goose-clay-card-bg)] !shadow-none !transition-none hover:!border-[var(--goose-clay-card-hover-border)] hover:!shadow-[var(--goose-clay-card-hover-shadow)]";

export const AI_ARTIFACT_HEADER_CLASS =
  "!border-b !border-[var(--goose-divider-subtle)] !px-3.5 !py-2.5";

/** 工具进度 / 审批卡软陶外壳，覆盖 .bui-approval 旧阴影与 20px 圆角 */
export const AI_CLAY_SURFACE_CARD_CLASS =
  "!rounded-[14px] !border !border-[var(--goose-clay-card-border)] !bg-[var(--goose-clay-card-bg)] !shadow-none";
