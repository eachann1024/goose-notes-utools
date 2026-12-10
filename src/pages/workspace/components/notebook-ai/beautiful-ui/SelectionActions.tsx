import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SelectionActions({
  children,
  className,
  busy,
}: {
  children: ReactNode;
  className?: string;
  busy?: boolean;
}) {
  return (
    <div
      className={cn(
        "bui-select-actions !border !border-[var(--goose-menu-ring)] !bg-[var(--goose-icon-well-bg)] !shadow-[var(--goose-clay-card-hover-shadow)]",
        className,
      )}
      data-busy={busy ? "true" : undefined}
    >
      {children}
    </div>
  );
}
