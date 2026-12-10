export type LocalFolderOpenAppKind = "file-manager" | "editor" | "terminal";

export interface LocalFolderOpenAppCandidate {
  id: string;
  label: string;
  appName: string;
  aliases?: string[];
  bundleIds?: string[];
  commands?: string[];
  kind: LocalFolderOpenAppKind;
  path?: string;
  isCustom?: boolean;
}

export const CUSTOM_OPEN_APP_PREFIX = "custom:";

export const LOCAL_FOLDER_FILE_MANAGER_CANDIDATES: LocalFolderOpenAppCandidate[] = [
  {
    id: "finder",
    label: "访达",
    appName: "Finder",
    aliases: ["Finder"],
    bundleIds: ["com.apple.finder"],
    kind: "file-manager",
  },
  {
    id: "path-finder",
    label: "Path Finder",
    appName: "Path Finder",
    bundleIds: ["com.cocoatech.PathFinder"],
    kind: "file-manager",
  },
  {
    id: "forklift",
    label: "ForkLift",
    appName: "ForkLift",
    bundleIds: [
      "com.binarynights.ForkLift",
      "com.binarynights.ForkLift-3",
      "com.binarynights.ForkLift-4",
    ],
    kind: "file-manager",
  },
  {
    id: "commander-one",
    label: "Commander One",
    appName: "Commander One",
    bundleIds: ["com.eltima.cmd1", "com.electronic.commanderone"],
    kind: "file-manager",
  },
];

export const LOCAL_FOLDER_EDITOR_CANDIDATES: LocalFolderOpenAppCandidate[] = [
  {
    id: "cursor",
    label: "Cursor",
    appName: "Cursor",
    bundleIds: ["com.todesktop.230313mzl4w4u92"],
    commands: ["cursor"],
    kind: "editor",
  },
  {
    id: "trae",
    label: "Trae",
    appName: "Trae",
    bundleIds: ["com.trae.app", "cn.trae.app"],
    commands: ["trae"],
    kind: "editor",
  },
  {
    id: "zed",
    label: "Zed",
    appName: "Zed",
    bundleIds: ["dev.zed.Zed", "dev.zed.Zed-Preview"],
    commands: ["zed"],
    kind: "editor",
  },
  {
    id: "vscode",
    label: "Visual Studio Code",
    appName: "Visual Studio Code",
    aliases: ["Code"],
    bundleIds: ["com.microsoft.VSCode", "com.microsoft.VSCodeInsiders"],
    commands: ["code"],
    kind: "editor",
  },
  {
    id: "windsurf",
    label: "Windsurf",
    appName: "Windsurf",
    bundleIds: ["com.exafunction.windsurf"],
    commands: ["windsurf"],
    kind: "editor",
  },
  {
    id: "typora",
    label: "Typora",
    appName: "Typora",
    bundleIds: ["abnerworks.Typora"],
    commands: ["typora"],
    kind: "editor",
  },
  {
    id: "obsidian",
    label: "Obsidian",
    appName: "Obsidian",
    bundleIds: ["md.obsidian"],
    kind: "editor",
  },
  {
    id: "sublime-text",
    label: "Sublime Text",
    appName: "Sublime Text",
    aliases: ["Sublime Text 2"],
    bundleIds: ["com.sublimetext.4", "com.sublimetext.3", "com.sublimetext.2"],
    commands: ["subl"],
    kind: "editor",
  },
  {
    id: "vscodium",
    label: "VSCodium",
    appName: "VSCodium",
    bundleIds: ["com.vscodium", "com.visualstudio.code.oss"],
    commands: ["codium"],
    kind: "editor",
  },
  {
    id: "coteditor",
    label: "CotEditor",
    appName: "CotEditor",
    bundleIds: ["com.coteditor.CotEditor"],
    kind: "editor",
  },
  {
    id: "bbedit",
    label: "BBEdit",
    appName: "BBEdit",
    bundleIds: ["com.barebones.bbedit"],
    commands: ["bbedit"],
    kind: "editor",
  },
  {
    id: "textmate",
    label: "TextMate",
    appName: "TextMate",
    bundleIds: ["com.macromates.TextMate", "com.macromates.TextMate.preview"],
    commands: ["mate"],
    kind: "editor",
  },
  {
    id: "nova",
    label: "Nova",
    appName: "Nova",
    bundleIds: ["com.panic.Nova"],
    kind: "editor",
  },
  {
    id: "webstorm",
    label: "WebStorm",
    appName: "WebStorm",
    aliases: ["JetBrains WebStorm"],
    bundleIds: ["com.jetbrains.WebStorm", "com.jetbrains.WebStorm-EAP"],
    kind: "editor",
  },
  {
    id: "intellij-idea",
    label: "IntelliJ IDEA",
    appName: "IntelliJ IDEA",
    aliases: ["IntelliJ IDEA Ultimate", "IntelliJ IDEA CE"],
    bundleIds: [
      "com.jetbrains.intellij",
      "com.jetbrains.intellij.ce",
      "com.jetbrains.intellij-EAP",
    ],
    kind: "editor",
  },
  {
    id: "pycharm",
    label: "PyCharm",
    appName: "PyCharm",
    aliases: ["PyCharm Professional", "PyCharm CE"],
    bundleIds: [
      "com.jetbrains.pycharm",
      "com.jetbrains.pycharm.ce",
      "com.jetbrains.pycharm-EAP",
    ],
    kind: "editor",
  },
  {
    id: "goland",
    label: "GoLand",
    appName: "GoLand",
    bundleIds: ["com.jetbrains.goland", "com.jetbrains.goland-EAP"],
    kind: "editor",
  },
  {
    id: "phpstorm",
    label: "PhpStorm",
    appName: "PhpStorm",
    bundleIds: ["com.jetbrains.PhpStorm", "com.jetbrains.PhpStorm-EAP"],
    kind: "editor",
  },
  {
    id: "rubymine",
    label: "RubyMine",
    appName: "RubyMine",
    bundleIds: ["com.jetbrains.rubymine", "com.jetbrains.rubymine-EAP"],
    kind: "editor",
  },
  {
    id: "clion",
    label: "CLion",
    appName: "CLion",
    bundleIds: ["com.jetbrains.CLion", "com.jetbrains.CLion-EAP"],
    kind: "editor",
  },
  {
    id: "fleet",
    label: "Fleet",
    appName: "Fleet",
    bundleIds: ["Fleet.app", "com.jetbrains.fleet"],
    kind: "editor",
  },
];

export const LOCAL_FOLDER_TERMINAL_CANDIDATES: LocalFolderOpenAppCandidate[] = [
  {
    id: "terminal",
    label: "终端",
    appName: "Terminal",
    aliases: ["Terminal"],
    bundleIds: ["com.apple.Terminal"],
    kind: "terminal",
  },
  {
    id: "iterm",
    label: "iTerm2",
    appName: "iTerm",
    aliases: ["iTerm2"],
    bundleIds: ["com.googlecode.iterm2"],
    kind: "terminal",
  },
  {
    id: "ghostty",
    label: "Ghostty",
    appName: "Ghostty",
    bundleIds: ["com.mitchellh.ghostty"],
    commands: ["ghostty"],
    kind: "terminal",
  },
  {
    id: "wezterm",
    label: "WezTerm",
    appName: "WezTerm",
    bundleIds: ["com.github.wez.wezterm"],
    commands: ["wezterm"],
    kind: "terminal",
  },
  {
    id: "warp",
    label: "Warp",
    appName: "Warp",
    bundleIds: ["dev.warp.Warp-Stable", "dev.warp.Warp"],
    kind: "terminal",
  },
  {
    id: "kitty",
    label: "Kitty",
    appName: "kitty",
    aliases: ["Kitty"],
    bundleIds: ["net.kovidgoyal.kitty"],
    commands: ["kitty"],
    kind: "terminal",
  },
  {
    id: "alacritty",
    label: "Alacritty",
    appName: "Alacritty",
    bundleIds: ["org.alacritty", "io.alacritty"],
    commands: ["alacritty"],
    kind: "terminal",
  },
  {
    id: "tabby",
    label: "Tabby",
    appName: "Tabby",
    bundleIds: ["org.tabby"],
    commands: ["tabby"],
    kind: "terminal",
  },
  {
    id: "hyper",
    label: "Hyper",
    appName: "Hyper",
    bundleIds: ["co.zeit.hyper"],
    commands: ["hyper"],
    kind: "terminal",
  },
  {
    id: "rio",
    label: "Rio",
    appName: "Rio",
    bundleIds: ["com.raphaelamorim.rio"],
    commands: ["rio"],
    kind: "terminal",
  },
  {
    id: "cmux",
    label: "Cmux",
    appName: "Cmux",
    bundleIds: ["com.cmuxterm.app", "dev.cmux.cmux"],
    commands: ["cmux"],
    kind: "terminal",
  },
  {
    id: "otty",
    label: "Otty",
    appName: "Otty",
    bundleIds: ["io.appmakes.otty"],
    commands: ["otty"],
    kind: "terminal",
  },
  {
    id: "kero",
    label: "Kero",
    appName: "Kero",
    bundleIds: ["dev.kero.app"],
    kind: "terminal",
  },
];

const CANDIDATES_BY_KIND: Record<
  LocalFolderOpenAppKind,
  LocalFolderOpenAppCandidate[]
> = {
  "file-manager": LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
  editor: LOCAL_FOLDER_EDITOR_CANDIDATES,
  terminal: LOCAL_FOLDER_TERMINAL_CANDIDATES,
};

export const ALL_LOCAL_FOLDER_OPEN_APP_CANDIDATES: LocalFolderOpenAppCandidate[] = [
  ...LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
  ...LOCAL_FOLDER_EDITOR_CANDIDATES,
  ...LOCAL_FOLDER_TERMINAL_CANDIDATES,
];

function isSafeAbsoluteAppPath(value: string): boolean {
  if (!value || /[\0\r\n]/.test(value)) return false;
  return /^(\/|~\/|[A-Za-z]:[\\/])/.test(value);
}

export function isCustomOpenAppValue(value: string): boolean {
  if (!value.startsWith(CUSTOM_OPEN_APP_PREFIX)) return false;
  const appPath = value.slice(CUSTOM_OPEN_APP_PREFIX.length).trim();
  return isSafeAbsoluteAppPath(appPath);
}

export function getCustomOpenAppPath(value: string): string | null {
  if (!isCustomOpenAppValue(value)) return null;
  return value.slice(CUSTOM_OPEN_APP_PREFIX.length).trim();
}

export function makeCustomOpenAppId(appPath: string): string {
  return `${CUSTOM_OPEN_APP_PREFIX}${appPath.trim()}`;
}

export function extractOpenAppNameFromPath(appPath: string): string {
  const parts = appPath.trim().split(/[\\/]+/).filter(Boolean);
  const base = parts[parts.length - 1] ?? "";
  return base.replace(/\.(app|exe|cmd|bat|lnk)$/i, "").trim();
}

/**
 * 将设置值规范化为固定候选枚举 ID 或已选自定义应用路径（`custom:<absPath>`）；
 * 兼容旧版保存的 appName / alias，不在候选表内的任意命令归零为系统默认（""）。
 */
export function normalizeLocalFolderAppId(
  kind: LocalFolderOpenAppKind,
  value: unknown,
): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (isCustomOpenAppValue(trimmed)) {
    return makeCustomOpenAppId(getCustomOpenAppPath(trimmed)!);
  }
  if (isSafeAbsoluteAppPath(trimmed)) {
    return makeCustomOpenAppId(trimmed);
  }
  const lower = trimmed.toLowerCase().replace(/\.app$/i, "");
  const list = CANDIDATES_BY_KIND[kind] ?? [];
  const matched = list.find((candidate) => {
    if (candidate.id.toLowerCase() === lower) return true;
    if (candidate.appName.toLowerCase() === lower) return true;
    if (candidate.aliases?.some((a) => a.toLowerCase() === lower)) return true;
    if (candidate.commands?.some((c) => c.toLowerCase() === lower)) return true;
    return false;
  });
  return matched ? matched.id : "";
}

export function formatLocalFolderOpenAppName(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const customPath = getCustomOpenAppPath(trimmed);
  if (customPath) {
    return extractOpenAppNameFromPath(customPath) || fallback;
  }
  if (isSafeAbsoluteAppPath(trimmed)) {
    return extractOpenAppNameFromPath(trimmed) || fallback;
  }
  const lower = trimmed.toLowerCase();
  const matched = ALL_LOCAL_FOLDER_OPEN_APP_CANDIDATES.find(
    (c) =>
      c.id.toLowerCase() === lower ||
      c.appName.toLowerCase() === lower ||
      c.aliases?.some((a) => a.toLowerCase() === lower) ||
      c.commands?.some((cmd) => cmd.toLowerCase() === lower),
  );
  if (matched) return matched.label;
  return fallback;
}
