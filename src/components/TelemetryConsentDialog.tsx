import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PRIVACY_POLICY_URL } from "@/lib/analytics";
import {
  needsTelemetryConsent,
  setTelemetryEnabled,
  subscribeTelemetry,
  TELEMETRY_DISCLOSURE,
} from "@/lib/telemetry";

function openPrivacyPolicy() {
  if (typeof window !== "undefined" && window.utools?.shellOpenExternal) {
    window.utools.shellOpenExternal(PRIVACY_POLICY_URL);
    return;
  }
  window.open(PRIVACY_POLICY_URL, "_blank", "noopener,noreferrer");
}

export function TelemetryConsentDialog() {
  const [open, setOpen] = useState(() => needsTelemetryConsent());
  const acceptBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sync = () => setOpen(needsTelemetryConsent());
    sync();
    return subscribeTelemetry(sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      acceptBtnRef.current?.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, [open]);

  const handleDecline = () => {
    setTelemetryEnabled(false);
    setOpen(false);
  };

  const handleAccept = () => {
    setTelemetryEnabled(true);
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && needsTelemetryConsent()) {
          handleDecline();
        }
      }}
    >
      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-sm flex-col gap-4">
        <DialogHeader className="shrink-0">
          <DialogTitle>帮我们改进鹅的笔记</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] p-3.5 text-sm leading-relaxed text-foreground">
          <p>{TELEMETRY_DISCLOSURE.summary}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            会发送到 {TELEMETRY_DISCLOSURE.host}，可在 设置 → 隐私与统计 随时关闭。{" "}
            <button
              type="button"
              onClick={openPrivacyPolicy}
              className="text-[var(--goose-accent-link)] underline underline-offset-2 transition-none hover:text-[var(--goose-accent-link-hover)]"
            >
              了解详情
            </button>
          </p>
        </div>

        <DialogFooter className="shrink-0 gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="transition-none"
            onClick={handleDecline}
          >
            不用了
          </Button>
          <Button
            ref={acceptBtnRef}
            type="button"
            autoFocus
            className="transition-none"
            onClick={handleAccept}
          >
            好的
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
