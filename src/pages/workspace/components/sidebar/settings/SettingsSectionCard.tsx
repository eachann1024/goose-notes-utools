import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SettingsSectionTone = "default" | "danger";

export const SETTINGS_ROW_CLASS =
  "rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] transition-[background-color,border-color] duration-150 hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)]";

export const SETTINGS_ICON_WELL_CLASS =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)]";

export function SettingsIconWell({
  children,
  active = false,
  className,
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        SETTINGS_ICON_WELL_CLASS,
        active &&
          "border-[var(--goose-interactive-selected)] text-[var(--goose-interactive-selected-fg)]",
        className,
      )}
    >
      {children}
    </span>
  );
}

interface SettingsSectionCardProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  tone?: SettingsSectionTone;
  className?: string;
  contentClassName?: string;
  children?: ReactNode;
}

export function SettingsSectionCard({
  title,
  description,
  actions,
  tone = "default",
  className,
  contentClassName,
  children,
}: SettingsSectionCardProps) {
  return (
    <section
      className={cn(
        "rounded-[14px] bg-transparent py-1",
        tone === "danger" ? "pt-2" : "",
        className,
      )}
    >
      {title || description || actions ? (
        <header className="mb-2.5 flex items-start justify-between gap-3">
          <div>
            {title ? (
              <h4 className="text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                {title}
              </h4>
            ) : null}
            {description ? (
              <p className="mt-1 text-[12px] leading-[1.4] text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </header>
      ) : null}

      {children ? (
        <div className={cn("space-y-2", contentClassName)}>{children}</div>
      ) : null}
    </section>
  );
}
