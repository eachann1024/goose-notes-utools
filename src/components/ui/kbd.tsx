import { cn, formatShortcut } from "@/lib/utils";

interface KbdProps {
  shortcut: string;
  className?: string;
}

export function Kbd({ shortcut, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        "pointer-events-none inline-flex h-5 select-none items-center rounded-[6px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-[var(--goose-icon-well-shadow)]",
        className,
      )}
    >
      {formatShortcut(shortcut)}
    </kbd>
  );
}
