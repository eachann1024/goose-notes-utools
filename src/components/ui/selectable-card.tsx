import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

const selectableCardVariants = cva(
  "w-full rounded-lg border text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      selected: {
        true: "border-transparent bg-[var(--goose-interactive-selected)] text-[var(--goose-interactive-selected-fg)]",
        false:
          "border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)] hover:text-foreground",
      },
      tone: {
        default: "",
        danger: "hover:bg-[var(--goose-color-danger-subtle-bg)]",
      },
    },
    defaultVariants: {
      selected: false,
      tone: "default",
    },
  },
);

export interface SelectableCardProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof selectableCardVariants> {}

const SelectableCard = React.forwardRef<HTMLButtonElement, SelectableCardProps>(
  ({ className, selected, tone, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(selectableCardVariants({ selected, tone, className }))}
        {...props}
      />
    );
  },
);

SelectableCard.displayName = "SelectableCard";

export { SelectableCard };
