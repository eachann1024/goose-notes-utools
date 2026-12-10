import { getUToolsApi } from "./env";
import type {
  LocalFolderOpenAppCandidate,
  LocalFolderOpenAppKind,
} from "@/lib/local-folder-open-apps";

type GooseFsShellBridge = {
  listAvailableOpenApps?: <T extends LocalFolderOpenAppCandidate>(
    candidates: T[],
    options?: { forceRefresh?: boolean },
  ) => Promise<T[]>;
  listCustomOpenApps?: (
    kind: LocalFolderOpenAppKind,
  ) => Promise<LocalFolderOpenAppCandidate[]>;
  selectCustomOpenApp?: (
    kind: LocalFolderOpenAppKind,
  ) => Promise<LocalFolderOpenAppCandidate | null>;
  openWithApp?: (path: string, app: string) => Promise<boolean>;
  openTerminalAtPath?: (path: string, terminal?: string) => Promise<boolean>;
};

const getGooseFsShellBridge = (): GooseFsShellBridge | null =>
  typeof window !== "undefined"
    ? (window as Window & { gooseFs?: GooseFsShellBridge }).gooseFs ?? null
    : null;

const listAvailableOpenAppsResolvedCache = new Map<string, LocalFolderOpenAppCandidate[]>();
const listAvailableOpenAppsPendingCache = new Map<
  string,
  Promise<{ apps: LocalFolderOpenAppCandidate[]; error: string | null }>
>();

const getCandidatesSignature = (candidates: LocalFolderOpenAppCandidate[]): string =>
  candidates
    .map((c) =>
      [
        c.id,
        c.appName,
        (c.aliases || []).join("|"),
        (c.bundleIds || []).join("|"),
        (c.commands || []).join("|"),
        c.kind,
      ].join("~"),
    )
    .join(";;");

export const getCachedAvailableOpenApps = <T extends LocalFolderOpenAppCandidate>(
  candidates: T[],
): T[] | null => {
  if (!Array.isArray(candidates) || candidates.length === 0) return [];
  const cached = listAvailableOpenAppsResolvedCache.get(getCandidatesSignature(candidates));
  return cached && cached.length > 0 ? (cached as T[]) : null;
};

export const clearAvailableOpenAppsCache = (): void => {
  listAvailableOpenAppsResolvedCache.clear();
  listAvailableOpenAppsPendingCache.clear();
};


export const shell = {
  copyText: (text: string): void => {
    const utools = getUToolsApi();
    if (!utools) return;
    utools.copyText?.(text);
  },

  copyImage: (dataUrl: string): void => {
    const utools = getUToolsApi();
    if (utools && typeof utools.copyImage === "function") {
      utools.copyImage(dataUrl);
      return;
    }
    const api =
      typeof window !== "undefined"
        ? (window as Window).gooseDesktop ?? null
        : null;
    if (api?.writeImage) {
      void api.writeImage(dataUrl).catch(() => {});
    }
  },

  showNotification: (body: string): void => {
    const utools = getUToolsApi();
    if (!utools) return;
    utools.showNotification?.(body);
  },

  openUrl: (url: string, useInternalBrowser = true): void => {
    const utools = getUToolsApi();
    if (utools) {
      if (useInternalBrowser && typeof utools?.ubrowser?.goto === "function") {
        utools.ubrowser.goto(url).run();
        return;
      }
      utools.shellOpenExternal?.(url);
      return;
    }
    // Electron 桌面端没有 utools API，改用 gooseDesktop.openUrl。
    const desktop =
      typeof window !== "undefined"
        ? (window as Window & { gooseDesktop?: { openUrl?: (u: string) => Promise<void> } }).gooseDesktop
        : null;
    if (desktop?.openUrl) {
      void desktop.openUrl(url).catch(() => {});
    }
  },

  openPath: async (targetPath: string): Promise<boolean> => {
    const utools = getUToolsApi();
    if (utools && typeof utools.shellOpenPath === "function") {
      try {
        const result = await Promise.resolve(utools.shellOpenPath(targetPath));
        if (typeof result === "string") return result.length === 0;
        return result !== false;
      } catch {
        return false;
      }
    }
    // Electron 桌面端没有 utools API，改用 gooseDesktop.openPath。
    const desktop =
      typeof window !== "undefined"
        ? (window as Window & { gooseDesktop?: { openPath?: (p: string) => Promise<void> } }).gooseDesktop
        : null;
    if (desktop?.openPath) {
      try {
        await desktop.openPath(targetPath);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  },

  showItemInFolder: async (targetPath: string): Promise<boolean> => {
    const utools = getUToolsApi();
    if (utools && typeof utools.shellShowItemInFolder === "function") {
      try {
        await Promise.resolve(utools.shellShowItemInFolder(targetPath));
        return true;
      } catch {
        return false;
      }
    }
    // Electron 桌面端没有 utools API，改用 gooseDesktop.showItemInFolder。
    const desktop =
      typeof window !== "undefined"
        ? (window as Window & { gooseDesktop?: { showItemInFolder?: (p: string) => Promise<void> } }).gooseDesktop
        : null;
    if (desktop?.showItemInFolder) {
      try {
        await desktop.showItemInFolder(targetPath);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  },

  openWithEditor: async (filePath: string, editor: string): Promise<boolean> => {
    const gooseFs = getGooseFsShellBridge();
    if (editor && gooseFs?.openWithApp) {
      try {
        return await gooseFs.openWithApp(filePath, editor);
      } catch {
        return false;
      }
    }
    return shell.openPath(filePath);
  },

  openWithApp: async (targetPath: string, app: string): Promise<boolean> => {
    const gooseFs = getGooseFsShellBridge();
    if (!app.trim() || !gooseFs?.openWithApp) return false;
    try {
      return await gooseFs.openWithApp(targetPath, app.trim());
    } catch {
      return false;
    }
  },

  openTerminalAtPath: async (targetPath: string, terminal: string): Promise<boolean> => {
    const gooseFs = getGooseFsShellBridge();
    if (!gooseFs?.openTerminalAtPath) return false;
    try {
      return await gooseFs.openTerminalAtPath(targetPath, terminal.trim() || undefined);
    } catch {
      return false;
    }
  },

  detectAvailableOpenApps: async <T extends LocalFolderOpenAppCandidate>(
    candidates: T[],
    options?: { forceRefresh?: boolean },
  ): Promise<{ apps: T[]; error: string | null }> => {
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return { apps: [], error: null };
    }
    const forceRefresh = Boolean(options?.forceRefresh);
    const key = getCandidatesSignature(candidates);

    if (forceRefresh) {
      listAvailableOpenAppsResolvedCache.delete(key);
      listAvailableOpenAppsPendingCache.delete(key);
    } else {
      const resolved = listAvailableOpenAppsResolvedCache.get(key);
      if (resolved && resolved.length > 0) {
        return { apps: resolved as T[], error: null };
      }

      const pendingCached = listAvailableOpenAppsPendingCache.get(key);
      if (pendingCached) {
        const res = await pendingCached;
        return { apps: res.apps as T[], error: res.error };
      }
    }

    const gooseFs = getGooseFsShellBridge();
    if (!gooseFs?.listAvailableOpenApps) {
      return { apps: [], error: "当前环境不支持应用检测" };
    }

    const pendingEntry: {
      promise?: Promise<{ apps: LocalFolderOpenAppCandidate[]; error: string | null }>;
    } = {};
    const pending = (async () => {
      try {
        const result = await gooseFs.listAvailableOpenApps!(candidates, {
          forceRefresh,
        });
        const list = Array.isArray(result) ? result : [];
        // 空结果不缓存，确保后续打开设置或重试可以重新检测
        if (list.length > 0) {
          listAvailableOpenAppsResolvedCache.set(key, list);
        }
        return { apps: list, error: null };
      } catch (err) {
        const message =
          err instanceof Error && err.message.trim()
            ? err.message.trim()
            : "应用检测失败";
        return { apps: [], error: message };
      } finally {
        if (listAvailableOpenAppsPendingCache.get(key) === pendingEntry.promise) {
          listAvailableOpenAppsPendingCache.delete(key);
        }
      }
    })();
    pendingEntry.promise = pending;

    listAvailableOpenAppsPendingCache.set(key, pending);
    const res = await pending;
    return { apps: res.apps as T[], error: res.error };
  },

  listAvailableOpenApps: async <T extends LocalFolderOpenAppCandidate>(
    candidates: T[],
    options?: { forceRefresh?: boolean },
  ): Promise<T[]> => {
    const res = await shell.detectAvailableOpenApps(candidates, options);
    return res.apps;
  },

  listCustomOpenApps: async (
    kind: LocalFolderOpenAppKind,
  ): Promise<LocalFolderOpenAppCandidate[]> => {
    const gooseFs = getGooseFsShellBridge();
    if (!gooseFs?.listCustomOpenApps) return [];
    try {
      const items = await gooseFs.listCustomOpenApps(kind);
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  },

  selectCustomOpenApp: async (
    kind: LocalFolderOpenAppKind,
  ): Promise<LocalFolderOpenAppCandidate | null> => {
    const gooseFs = getGooseFsShellBridge();
    if (!gooseFs?.selectCustomOpenApp) {
      throw new Error("当前环境不支持选择应用");
    }
    return await gooseFs.selectCustomOpenApp(kind);
  },

  getDownloadsPath: async (): Promise<string | null> => {
    const utools = getUToolsApi();
    if (utools?.getPath) {
      try {
        const dir = utools.getPath("downloads");
        if (typeof dir === "string" && dir.trim()) return dir;
      } catch {
        /* ignore */
      }
    }
    const desktop =
      typeof window !== "undefined"
        ? (
            window as Window & {
              gooseDesktop?: { getDownloadsPath?: () => Promise<string> };
            }
          ).gooseDesktop
        : null;
    if (desktop?.getDownloadsPath) {
      try {
        const dir = await desktop.getDownloadsPath();
        return typeof dir === "string" && dir.trim() ? dir : null;
      } catch {
        return null;
      }
    }
    return null;
  },
};

export const warmLocalFolderOpenApps = async (
  candidateGroups: LocalFolderOpenAppCandidate[][],
): Promise<void> => {
  await Promise.all(
    candidateGroups.map((candidates) => shell.listAvailableOpenApps(candidates)),
  );
};
