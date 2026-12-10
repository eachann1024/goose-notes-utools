import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 外壳基础控件：原生 input（避免 HeroUI/RAC 在 Electron 旧内核下受控输入失效）。
 * 业务契约：type/value/onChange(e)/placeholder/disabled/id/autoFocus/onKeyDown/autoComplete/ref…
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        data-slot="input"
        className={cn(
          "flex h-10 w-full rounded-[10px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-3 py-2 text-base text-foreground shadow-[var(--goose-icon-well-shadow)] ring-offset-background transition-none file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground hover:border-[var(--goose-clay-card-hover-border)] focus-visible:border-[var(--goose-accent-focus)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
