import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Toaster as Sonner, toast as sonnerToast } from "sonner";
import type { ExternalToast } from "sonner";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToasterProps = React.ComponentProps<typeof Sonner>;
type ToastMessage = Parameters<typeof sonnerToast>[0];

const defaultToastClassNames = {
  // 注意：
  // 1. 不要加 `toast` 标记类 —— @heroui/styles 定义了同名 .toast 组件类
  //    （position:absolute/left:0/right:0/pointer-events 等），会劫持 sonner 的布局
  //    并让关闭按钮点击失效。
  // 2. 不要加 !opacity-100 —— sonner 靠 opacity:0 隐藏过期/超出堆叠数的
  //    toast（data-visible=false），强制不透明会让"幽灵 toast"留在屏幕上且点不动。
  // 3. 宽度由 goose-toast.css 控制：max-content + max-width，避免固定宽。
  toast:
    // 方案三：白纸（深色暖深纸）+ 细描边 + 柔投影，实色兼容 Electron 旧内核
    "group goose-toast !bg-[hsl(var(--popover))] !text-foreground !border !border-[hsl(var(--border))] !shadow-[0_12px_28px_rgba(15,23,42,0.13),0_2px_6px_rgba(15,23,42,0.06)] dark:!shadow-[0_12px_28px_rgba(0,0,0,0.42),0_2px_6px_rgba(0,0,0,0.24)] !rounded-[12px] !py-2.5 !pl-3 !pr-2.5 !font-medium !text-[13px] !overflow-visible",
  title: "!text-foreground !opacity-100 !font-medium !text-[13px]",
  description: "!text-muted-foreground !text-xs",
  actionButton:
    "!bg-primary !text-primary-foreground hover:!brightness-95 !rounded-[8px] !px-2.5 !h-7 !text-xs !font-medium !border !border-transparent transition-[background-color,filter,opacity] duration-100",
  cancelButton:
    "!bg-muted !text-muted-foreground hover:!brightness-95 !rounded-[8px] !px-2.5 !h-7 !text-xs !font-medium transition-[background-color,filter,opacity] duration-100",
  // 轻量关闭：默认细 X，悬停圆斑高亮
  // 不加 !bg-transparent（@layer utilities !important 会压过 goose-toast.css 的 :hover 背景）
  closeButton:
    "goose-toast-close !absolute !left-auto !right-2 !top-2 !transform-none !translate-x-0 !translate-y-0 !h-6 !w-6 !rounded-full !border-0 !opacity-70 hover:!opacity-100 !text-muted-foreground hover:!text-foreground !transition-none !cursor-pointer !shadow-none",
  error:
    "goose-toast-error !border-[rgba(200,25,46,0.18)] dark:!border-[rgba(255,109,125,0.18)]",
  success: "goose-toast-success",
  icon: "goose-toast-icon",
} satisfies NonNullable<ToasterProps["toastOptions"]>["classNames"];

function SuccessToastIcon() {
  return (
    <span className="goose-toast-success-mark" aria-hidden="true">
      <Check className="h-3 w-3" strokeWidth={2.6} />
    </span>
  );
}

function ErrorToastIcon() {
  return (
    <span className="goose-toast-error-mark" aria-hidden="true">
      !
    </span>
  );
}

function CloseToastIcon() {
  return <X className="pointer-events-none h-3.5 w-3.5" strokeWidth={2.1} />;
}

function successToast(message: ToastMessage, data?: ExternalToast) {
  const { className, classNames, ...rest } = data ?? {};
  return sonnerToast.success(message, {
    ...rest,
    className: cn("goose-toast-success", className),
    classNames: {
      ...classNames,
      toast: cn("goose-toast-success", classNames?.toast),
      success: cn("goose-toast-success", classNames?.success),
      actionButton: cn("goose-toast-success-action", classNames?.actionButton),
    },
  });
}

const Toaster = ({
  className,
  toastOptions,
  icons,
  ...props
}: ToasterProps) => {
  useEffect(() => {
    const handler = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      const closeBtn = target?.closest?.(
        "[data-sonner-toast] :is([data-close-button], .goose-toast-close)",
      ) as HTMLElement | null;
      if (!closeBtn || closeBtn.dataset.gooseDismissed === "1") return;
      closeBtn.dataset.gooseDismissed = "1";
      e.preventDefault();
      e.stopPropagation();
      closeBtn.click();
    };
    document.addEventListener("pointerdown", handler, true);
    return () => document.removeEventListener("pointerdown", handler, true);
  }, []);

  const toasterNode = (
    // 挂在 body 顶层并标 data-react-aria-top-layer：Dialog/Modal 打开时 React Aria
    // 会给 #root 设 inert，若 Toaster 留在 #root 内，toast 关闭/操作按钮会被整树锁死。
    <div
      data-react-aria-top-layer=""
      className="pointer-events-none fixed left-0 top-0 z-[22000] h-0 w-0 overflow-visible"
    >
      <Sonner
        theme="system"
        position="top-right"
        offset={22}
        mobileOffset={22}
        closeButton
        swipeDirections={["left", "right", "top"]}
        className={cn("toaster group goose-toaster z-[22000]", className)}
        // 关闭 sonner 默认 richColors，错误视觉完全由全局 goose-toast-error 接管
        richColors={false}
        icons={{
          ...icons,
          close: <CloseToastIcon />,
          success: <SuccessToastIcon />,
          error: <ErrorToastIcon />,
        }}
        toastOptions={{
          duration: 2600,
          ...toastOptions,
          classNames: {
            ...toastOptions?.classNames,
            toast: cn(
              defaultToastClassNames.toast,
              toastOptions?.classNames?.toast,
            ),
            title: cn(
              defaultToastClassNames.title,
              toastOptions?.classNames?.title,
            ),
            description: cn(
              defaultToastClassNames.description,
              toastOptions?.classNames?.description,
            ),
            actionButton: cn(
              defaultToastClassNames.actionButton,
              toastOptions?.classNames?.actionButton,
            ),
            cancelButton: cn(
              defaultToastClassNames.cancelButton,
              toastOptions?.classNames?.cancelButton,
            ),
            closeButton: cn(
              defaultToastClassNames.closeButton,
              toastOptions?.classNames?.closeButton,
            ),
            error: cn(
              defaultToastClassNames.error,
              toastOptions?.classNames?.error,
            ),
            success: cn(
              defaultToastClassNames.success,
              toastOptions?.classNames?.success,
            ),
            icon: cn(defaultToastClassNames.icon, toastOptions?.classNames?.icon),
          },
        }}
        {...props}
      />
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(toasterNode, document.body);
  }
  return toasterNode;
};

/**
 * 全局唯一 toast 入口。
 * 错误态强制走 goose-toast-error（红字 + 圆底!，干净无装饰纹理），
 * 业务侧不得绕过这套视觉。
 */
const toast = Object.assign(
  (message: ToastMessage, data?: ExternalToast) => sonnerToast(message, data),
  {
    success: successToast,
    info: (message: ToastMessage, data?: ExternalToast) =>
      sonnerToast.info(message, data),
    warning: (message: ToastMessage, data?: ExternalToast) =>
      sonnerToast.warning(message, data),
    error: (message: ToastMessage, data?: ExternalToast) => {
      const { icon: _ignoredIcon, ...rest } = data ?? {};
      return sonnerToast.error(message, {
        ...rest,
        // 业务侧不得覆盖错误图标 / 错误样式类
        icon: <ErrorToastIcon />,
        className: cn("goose-toast-error", rest.className),
        classNames: {
          ...rest.classNames,
          toast: cn("goose-toast-error", rest.classNames?.toast),
          error: cn("goose-toast-error", rest.classNames?.error),
          title: cn("goose-toast-error-title", rest.classNames?.title),
          description: cn(
            "goose-toast-error-description",
            rest.classNames?.description,
          ),
          icon: cn("goose-toast-icon", rest.classNames?.icon),
          closeButton: cn(
            "goose-toast-error-close",
            rest.classNames?.closeButton,
          ),
        },
      });
    },
    message: (message: ToastMessage, data?: ExternalToast) =>
      sonnerToast.message(message, data),
    loading: (message: ToastMessage, data?: ExternalToast) =>
      sonnerToast.loading(message, data),
    custom: sonnerToast.custom.bind(sonnerToast),
    promise: sonnerToast.promise.bind(sonnerToast),
    dismiss: sonnerToast.dismiss.bind(sonnerToast),
    getHistory: sonnerToast.getHistory.bind(sonnerToast),
    getToasts: sonnerToast.getToasts.bind(sonnerToast),
  },
);

export { Toaster, toast };
