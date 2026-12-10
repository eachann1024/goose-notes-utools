import type { ComponentProps } from "react";
import { Check } from "lucide-react";

/**
 * 不用 Streamdown 的 word blurIn：流结束时 isAnimating 翻转会拆掉 animate rehype 插件，
 * 整段 Markdown 重解析，长中文消息可卡主线程约 1s，连带输入框 BorderBeam 掉帧。
 * 流式增量本身已有「正在写出」感，足够。
 */

/** 任务列表的原生 checkbox 替换为自绘勾选框（样式见 notebook-ai.css） */
export function MdInput({
  node,
  ...props
}: ComponentProps<"input"> & { node?: unknown }) {
  void node;
  if (props.type === "checkbox") {
    return (
      <span
        className="ai-md-checkbox"
        data-checked={props.checked ? "true" : "false"}
      >
        {props.checked ? <Check strokeWidth={2.5} /> : null}
      </span>
    );
  }
  return <input {...props} />;
}

/**
 * 覆盖 Streamdown 默认 table。
 * 默认 table 带 w-full / 无 nowrap，且 utility 可能未被 Tailwind 扫到；
 * 这里用 plain DOM + notebook-ai.css 锁宽度与横向滚动（兼容 Electron 旧内核）。
 * node 是 hast 节点，不能落到 DOM 上；className 常含 w-full，直接丢弃。
 */
export function MdTable({
  children,
  node,
  className,
  style,
  ...props
}: ComponentProps<"table"> & { node?: unknown }) {
  void node;
  void className;
  // 单层 scroll wrapper：外层直接 overflow-x:auto，避免「外 hidden + 内 auto」在旧 Chromium 失效
  return (
    <div
      className="ai-md-table-scroll !rounded-[12px] !border !border-[var(--goose-clay-card-border)]"
      data-streamdown="table-wrapper"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        overflowX: "auto",
        overflowY: "hidden",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <table
        className="ai-md-table"
        data-streamdown="table"
        style={{
          width: "auto",
          minWidth: "100%",
          maxWidth: "none",
          tableLayout: "auto",
          borderCollapse: "collapse",
          ...style,
        }}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function MdThead({
  children,
  node,
  className,
  ...props
}: ComponentProps<"thead"> & { node?: unknown }) {
  void node;
  void className;
  return (
    <thead data-streamdown="table-header" {...props}>
      {children}
    </thead>
  );
}

export function MdTh({
  children,
  node,
  className,
  style,
  ...props
}: ComponentProps<"th"> & { node?: unknown }) {
  void node;
  void className;
  return (
    <th
      data-streamdown="table-header-cell"
      style={{ whiteSpace: "normal", wordBreak: "break-word", ...style }}
      {...props}
    >
      {children}
    </th>
  );
}

export function MdTr({
  children,
  node,
  className,
  ...props
}: ComponentProps<"tr"> & { node?: unknown }) {
  void node;
  void className;
  return (
    <tr data-streamdown="table-row" {...props}>
      {children}
    </tr>
  );
}

export function MdTd({
  children,
  node,
  className,
  style,
  ...props
}: ComponentProps<"td"> & { node?: unknown }) {
  void node;
  void className;
  return (
    <td
      data-streamdown="table-cell"
      style={{ whiteSpace: "normal", wordBreak: "break-word", ...style }}
      {...props}
    >
      {children}
    </td>
  );
}
