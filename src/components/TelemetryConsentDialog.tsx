import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  needsTelemetryConsent,
  setTelemetryEnabled,
  subscribeTelemetry,
  TELEMETRY_DISCLOSURE,
} from "@/lib/telemetry";

export function TelemetryConsentDialog() {
  const [open, setOpen] = useState(() => needsTelemetryConsent());
  const declineBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sync = () => setOpen(needsTelemetryConsent());
    sync();
    return subscribeTelemetry(sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      declineBtnRef.current?.focus();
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>匿名使用统计告知</DialogTitle>
          <DialogDescription>
            为了改进「鹅的笔记」，你可以选择是否开启匿名使用统计（默认关闭）。
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 rounded-[12px] border border-border/60 bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">上报域名：</span>
            {TELEMETRY_DISCLOSURE.host}
          </p>
          <p>
            <span className="font-medium text-foreground">用途：</span>
            {TELEMETRY_DISCLOSURE.purpose}
          </p>
          <div>
            <span className="font-medium text-foreground">发送字段：</span>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {TELEMETRY_DISCLOSURE.fields.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </div>
          <p>
            <span className="font-medium text-foreground">绝不发送：</span>
            {TELEMETRY_DISCLOSURE.never}
          </p>
          <p>
            <span className="font-medium text-foreground">关闭方式：</span>
            {TELEMETRY_DISCLOSURE.where}
          </p>
        </div>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            ref={declineBtnRef}
            type="button"
            variant="outline"
            autoFocus
            onClick={handleDecline}
          >
            不开启
          </Button>
          <Button type="button" onClick={handleAccept}>
            同意并开启
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
