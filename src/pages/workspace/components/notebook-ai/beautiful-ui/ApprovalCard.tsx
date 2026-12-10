import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AI_CLAY_SURFACE_CARD_CLASS } from "../clayStyles";

export function ApprovalCard({
    title,
    statusLabel,
    statusTone = "neutral",
    children,
    footer,
    className,
}: {
    title: string;
    statusLabel: string;
    statusTone?: "neutral" | "danger" | "success";
    children?: ReactNode;
    footer?: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn(
                "bui-root bui-approval notebook-ai-approval-plan !px-4 !py-4",
                AI_CLAY_SURFACE_CARD_CLASS,
                className,
            )}
            aria-label="AI 笔记变更计划"
        >
            <p
                className={cn(
                    "m-0 text-[12px] font-medium text-muted-foreground",
                    statusTone === "danger" &&
                        "text-[var(--goose-color-danger-focus)]",
                    statusTone === "success" &&
                        "text-[var(--goose-color-success)]",
                )}
            >
                {statusLabel}
            </p>
            <h3 className="mt-1 min-w-0 text-[16px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                {title}
            </h3>
            {children}
            {footer ? <div className="mt-4">{footer}</div> : null}
        </section>
    );
}
