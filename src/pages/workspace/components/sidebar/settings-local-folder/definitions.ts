export interface SettingsLocalFolderProps {
  localFolderFileManager: string;
  setLocalFolderFileManager: (value: string) => void;
  localFolderExternalEditor: string;
  setLocalFolderExternalEditor: (value: string) => void;
  localFolderTerminal: string;
  setLocalFolderTerminal: (value: string) => void;
  localFolderHiddenFolders: string[];
  setLocalFolderHiddenFolders: (folders: string[]) => void;
}

export const DEFAULT_HIDDEN_FOLDERS = ["assets"];

export const SETTINGS_OPTION_ROW_CLASS =
  "rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] transition-[background-color,border-color] duration-150 hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)]";

export const SYSTEM_FILE_MANAGER_IDS = new Set([
  "finder",
  "explorer",
  "nautilus",
]);

export const SYSTEM_TERMINAL_IDS = new Set([
  "terminal",
  "cmd",
  "x-terminal-emulator",
]);

export function getSystemDefaultLabels() {
  const platform = navigator.platform || navigator.userAgent;
  if (/Win/i.test(platform)) {
    return {
      fileManager: "系统默认（资源管理器）",
      terminal: "系统默认（命令提示符）",
    };
  }
  if (/Mac/i.test(platform)) {
    return {
      fileManager: "系统默认（访达）",
      terminal: "系统默认（终端）",
    };
  }
  return {
    fileManager: "系统默认（文件管理器）",
    terminal: "系统默认（终端）",
  };
}
