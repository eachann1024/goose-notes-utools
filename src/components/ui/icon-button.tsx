import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

const iconButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[8px] transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      tone: {
        default:
          "text-foreground hover:bg-[var(--goose-surface-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] data-[state=open]:bg-[var(--goose-interactive-selected)] data-[state=open]:text-[var(--goose-interactive-selected-fg)]",
        muted:
          "text-muted-foreground hover:bg-[var(--goose-surface-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] data-[state=open]:bg-[var(--goose-interactive-selected)] data-[state=open]:text-[var(--goose-interactive-selected-fg)]",
        danger:
          "text-[var(--goose-color-danger)] hover:bg-[var(--goose-color-danger-subtle-bg)] hover:text-[var(--goose-color-danger-focus)]",
        handle:
          "border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)] cursor-grab hover:bg-[var(--goose-surface-hover)] hover:text-foreground",
      },
      size: {
        xs: "h-6 w-6",
        sm: "h-7 w-7",
        icon: "h-8 w-8",
      },
      active: {
        true: "bg-[var(--goose-interactive-selected)] text-[var(--goose-interactive-selected-fg)] hover:bg-[var(--goose-interactive-selected)] hover:text-[var(--goose-interactive-selected-fg)]",
        false: "",
      },
    },
    defaultVariants: {
      tone: "default",
      size: "sm",
      active: false,
    },
  },
);

export interface IconButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, tone, size, active, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(iconButtonVariants({ tone, size, active, className }))}
        {...props}
      />
    );
  },
);

IconButton.displayName = "IconButton";

export { IconButton };
