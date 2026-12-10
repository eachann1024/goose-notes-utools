import * as React from "react";
import { cn } from "@/lib/utils";

export const textareaClass =
  "flex min-h-28 w-full rounded-[10px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-3 py-2 text-base text-foreground shadow-[var(--goose-icon-well-shadow)] ring-offset-background transition-none placeholder:text-muted-foreground hover:border-[var(--goose-clay-card-hover-border)] focus-visible:border-[var(--goose-accent-focus)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        textareaClass,
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
