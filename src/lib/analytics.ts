import {
  initTelemetry,
  track,
  trackError,
} from "@/lib/telemetry";
import { uToolsStorage } from "@/lib/storage";

export type TelemetrySurface = "workspace" | "quicknote";

export const PRIVACY_POLICY_URL = "https://goose.cooool.top/privacy/";

const TOKEN_RE = /^[A-Za-z0-9_.:+-]{1,40}$/;

let currentSurface: TelemetrySurface = "workspace";
let currentModule = "workspace";
let initialized = false;
let justColdStarted = false;
let coldStartTimer: ReturnType<typeof setTimeout> | null = null;

function cleanupLegacyTelemetryStorage(): void {
  try {
    uToolsStorage.removeItem("goose:telemetry:v1");
  } catch {
    /* ignore */
  }
}

function clearColdStartGuard(): void {
  justColdStarted = false;
  if (coldStartTimer !== null) {
    clearTimeout(coldStartTimer);
    coldStartTimer = null;
  }
}

const normalizeToken = (value: unknown, fallback: string): string => {
  const s = typeof value === "string" ? value.trim() : "";
  return TOKEN_RE.test(s) ? s : fallback;
};

export function setAnalyticsSurface(surface: TelemetrySurface): void {
  currentSurface = surface;
  currentModule = surface;
}

export function setAnalyticsModule(module: string): void {
  currentModule = normalizeToken(module, currentSurface);
}

export function trackAppError(error: unknown, module?: string): void {
  trackError(error, module ?? currentModule);
}

export function initAppTelemetry(options: {
  surface: TelemetrySurface;
  entry?: string;
  coldMs?: number;
  theme?: () => string;
  onWarmEnter?: () => void;
}): void {
  setAnalyticsSurface(options.surface);

  if (initialized) return;
  initialized = true;
  justColdStarted = true;
  coldStartTimer = setTimeout(() => {
    clearColdStartGuard();
  }, 1500);

  if (typeof window !== "undefined") {
    const handlePluginEnter = () => {
      if (currentSurface !== "workspace") return;
      if (justColdStarted) {
        clearColdStartGuard();
        return;
      }
      track("app.open");
      options.onWarmEnter?.();
    };

    const handleQuicknoteEnter = () => {
      if (currentSurface !== "quicknote") return;
      if (justColdStarted) {
        clearColdStartGuard();
        return;
      }
      track("app.open");
    };

    window.addEventListener("goose-note:plugin-enter", handlePluginEnter);
    window.addEventListener("goose-note:quicknote-enter", handleQuicknoteEnter);
  }

  cleanupLegacyTelemetryStorage();

  initTelemetry({
    project: "notes",
    version: typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "0.0.0",
    theme: options.theme,
    osVersion: () =>
      typeof window !== "undefined"
        ? window.__gooseSystemInfo?.osVersion || ""
        : "",
    arch: () =>
      typeof window !== "undefined"
        ? window.__gooseSystemInfo?.arch || ""
        : "",
    module: () => currentModule,
  });

  track("app.open");
}
