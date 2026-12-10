import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LOCAL_FOLDER_EDITOR_CANDIDATES,
  LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
  LOCAL_FOLDER_TERMINAL_CANDIDATES,
  type LocalFolderOpenAppCandidate,
  type LocalFolderOpenAppKind,
} from "@/lib/local-folder-open-apps";
import {
  clearAvailableOpenAppsCache,
  getCachedAvailableOpenApps,
  shell,
} from "@/lib/utools/shell";
import {
  SYSTEM_FILE_MANAGER_IDS,
  SYSTEM_TERMINAL_IDS,
  getSystemDefaultLabels,
} from "./definitions";
import { type SettingsLocalFolderBindings } from "./bindings";
import { toast } from "@/components/ui/sonner";

function mergeOpenAppOptions(
  detected: LocalFolderOpenAppCandidate[],
  custom: LocalFolderOpenAppCandidate[],
): LocalFolderOpenAppCandidate[] {
  if (custom.length === 0) return detected;
  const seen = new Set(detected.map((item) => item.id));
  const merged = [...detected];
  for (const item of custom) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}

export function useLocalFolderOpenAppOptions() {
  const [fileManagerOptions, setFileManagerOptions] = useState<
    LocalFolderOpenAppCandidate[]
  >(() => {
    const cached = getCachedAvailableOpenApps(
      LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
    );
    return cached
      ? cached.filter((item) => !SYSTEM_FILE_MANAGER_IDS.has(item.id))
      : [];
  });
  const [editorOptions, setEditorOptions] = useState<
    LocalFolderOpenAppCandidate[]
  >(() => getCachedAvailableOpenApps(LOCAL_FOLDER_EDITOR_CANDIDATES) ?? []);
  const [terminalOptions, setTerminalOptions] = useState<
    LocalFolderOpenAppCandidate[]
  >(() => {
    const cached = getCachedAvailableOpenApps(LOCAL_FOLDER_TERMINAL_CANDIDATES);
    return cached
      ? cached.filter((item) => !SYSTEM_TERMINAL_IDS.has(item.id))
      : [];
  });
  const systemDefaultLabels = useMemo(() => getSystemDefaultLabels(), []);

  return {
    fileManagerOptions,
    setFileManagerOptions,
    editorOptions,
    setEditorOptions,
    terminalOptions,
    setTerminalOptions,
    systemDefaultLabels,
  };
}

export function useLocalFolderOpenAppDetection({
  setFileManagerOptions,
  setEditorOptions,
  setTerminalOptions,
}: Pick<
  SettingsLocalFolderBindings,
  "setFileManagerOptions" | "setEditorOptions" | "setTerminalOptions"
>) {
  const hasInitialCache = Boolean(
    getCachedAvailableOpenApps(LOCAL_FOLDER_FILE_MANAGER_CANDIDATES) &&
      getCachedAvailableOpenApps(LOCAL_FOLDER_EDITOR_CANDIDATES) &&
      getCachedAvailableOpenApps(LOCAL_FOLDER_TERMINAL_CANDIDATES),
  );
  const [detecting, setDetecting] = useState(!hasInitialCache);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const applyAvailableApps = useCallback(
    (
      fileManagers: LocalFolderOpenAppCandidate[],
      editors: LocalFolderOpenAppCandidate[],
      terminals: LocalFolderOpenAppCandidate[],
      customFileManagers: LocalFolderOpenAppCandidate[],
      customEditors: LocalFolderOpenAppCandidate[],
      customTerminals: LocalFolderOpenAppCandidate[],
    ) => {
      setFileManagerOptions(
        mergeOpenAppOptions(
          fileManagers.filter((item) => !SYSTEM_FILE_MANAGER_IDS.has(item.id)),
          customFileManagers,
        ),
      );
      setEditorOptions(mergeOpenAppOptions(editors, customEditors));
      setTerminalOptions(
        mergeOpenAppOptions(
          terminals.filter((item) => !SYSTEM_TERMINAL_IDS.has(item.id)),
          customTerminals,
        ),
      );
    },
    [setEditorOptions, setFileManagerOptions, setTerminalOptions],
  );

  const performDetection = useCallback(
    async (forceRefresh: boolean) => {
      const requestId = ++requestIdRef.current;
      if (forceRefresh) {
        clearAvailableOpenAppsCache();
      }
      try {
        const [
          fmResult,
          edResult,
          termResult,
          customFms,
          customEds,
          customTerms,
        ] = await Promise.all([
          shell.detectAvailableOpenApps(LOCAL_FOLDER_FILE_MANAGER_CANDIDATES, {
            forceRefresh,
          }),
          shell.detectAvailableOpenApps(LOCAL_FOLDER_EDITOR_CANDIDATES, {
            forceRefresh,
          }),
          shell.detectAvailableOpenApps(LOCAL_FOLDER_TERMINAL_CANDIDATES, {
            forceRefresh,
          }),
          shell.listCustomOpenApps("file-manager"),
          shell.listCustomOpenApps("editor"),
          shell.listCustomOpenApps("terminal"),
        ]);

        if (!mountedRef.current || requestId !== requestIdRef.current) return;
        applyAvailableApps(
          fmResult.apps,
          edResult.apps,
          termResult.apps,
          customFms,
          customEds,
          customTerms,
        );
        const firstError =
          fmResult.error || edResult.error || termResult.error || null;
        setDetectionError(firstError);
      } catch (err) {
        if (!mountedRef.current || requestId !== requestIdRef.current) return;
        setDetectionError(
          err instanceof Error && err.message.trim()
            ? err.message.trim()
            : "应用检测失败",
        );
      } finally {
        if (mountedRef.current && requestId === requestIdRef.current) {
          setDetecting(false);
        }
      }
    },
    [applyAvailableApps],
  );

  useEffect(() => {
    const cachedFileManagers = getCachedAvailableOpenApps(
      LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
    );
    const cachedEditors = getCachedAvailableOpenApps(
      LOCAL_FOLDER_EDITOR_CANDIDATES,
    );
    const cachedTerminals = getCachedAvailableOpenApps(
      LOCAL_FOLDER_TERMINAL_CANDIDATES,
    );

    if (cachedFileManagers && cachedEditors && cachedTerminals) {
      void (async () => {
        const [customFms, customEds, customTerms] = await Promise.all([
          shell.listCustomOpenApps("file-manager"),
          shell.listCustomOpenApps("editor"),
          shell.listCustomOpenApps("terminal"),
        ]);
        if (!mountedRef.current) return;
        applyAvailableApps(
          cachedFileManagers,
          cachedEditors,
          cachedTerminals,
          customFms,
          customEds,
          customTerms,
        );
      })();
      return;
    }

    void performDetection(false);
  }, [applyAvailableApps, performDetection]);

  const redetect = useCallback(async () => {
    setDetecting(true);
    setDetectionError(null);
    await performDetection(true);
  }, [performDetection]);

  const selectOtherApp = useCallback(
    async (
      kind: LocalFolderOpenAppKind,
    ): Promise<LocalFolderOpenAppCandidate | null> => {
      try {
        const picked = await shell.selectCustomOpenApp(kind);
        if (!picked) return null;
        if (kind === "file-manager") {
          if (!SYSTEM_FILE_MANAGER_IDS.has(picked.id)) {
            setFileManagerOptions((prev) => mergeOpenAppOptions(prev, [picked]));
          }
        } else if (kind === "editor") {
          setEditorOptions((prev) => mergeOpenAppOptions(prev, [picked]));
        } else {
          if (!SYSTEM_TERMINAL_IDS.has(picked.id)) {
            setTerminalOptions((prev) => mergeOpenAppOptions(prev, [picked]));
          }
        }
        return picked;
      } catch (err) {
        toast.error(
          err instanceof Error && err.message.trim()
            ? err.message.trim()
            : "选择应用失败",
        );
        return null;
      }
    },
    [setEditorOptions, setFileManagerOptions, setTerminalOptions],
  );

  return {
    detecting,
    detectionError,
    redetect,
    selectOtherApp,
  };
}
