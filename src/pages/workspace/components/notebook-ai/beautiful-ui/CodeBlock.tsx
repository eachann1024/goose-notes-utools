import type { ReactNode } from "react";

export function CodeBlock({
  filename,
  language,
  children,
}: {
  filename?: string;
  language?: string;
  children: ReactNode;
}) {
  return (
    <div className="bui-code !rounded-[12px] !border !border-[var(--goose-clay-card-border)] !bg-[var(--goose-clay-card-bg)]">
      {filename || language ? (
        <div className="bui-code-bar !border-b !border-[var(--goose-divider-subtle)] !px-3 !py-1.5 text-muted-foreground">
          <span className="font-mono text-[12px] font-medium text-foreground">
            {filename || language}
          </span>
          {filename && language ? (
            <span className="text-[11.5px] text-muted-foreground">{language}</span>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}
