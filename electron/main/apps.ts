import { BrowserWindow, dialog } from "electron";
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import {
  ALL_LOCAL_FOLDER_OPEN_APP_CANDIDATES,
  CUSTOM_OPEN_APP_PREFIX,
  extractOpenAppNameFromPath,
  type LocalFolderOpenAppCandidate,
  type LocalFolderOpenAppKind,
} from "../../src/lib/local-folder-open-apps";
import { userDataRoot } from "./allowlist";

export type OpenApp = { name: string; path: string; bundleId?: string | null };

type ScannedMacApp = {
  name: string;
  path: string;
  bundleId: string | null;
  displayName: string | null;
};

type MacAppIndex = {
  apps: ScannedMacApp[];
  byBundleId: Map<string, ScannedMacApp>;
  byName: Map<string, ScannedMacApp>;
};

type CustomOpenAppEntry = {
  id: string;
  path: string;
  label: string;
  kinds: Set<LocalFolderOpenAppKind>;
};

const OPEN_APP_BY_ID = new Map(
  ALL_LOCAL_FOLDER_OPEN_APP_CANDIDATES.map((candidate) => [candidate.id, candidate]),
);
const OPEN_APP_KINDS = new Set<LocalFolderOpenAppKind>([
  "file-manager",
  "editor",
  "terminal",
]);

const commandPathCache = new Map<string, string | null>();
const listAvailableOpenAppsCache = new Map<string, LocalFolderOpenAppCandidate[]>();
let macAppIndexCache: MacAppIndex | null = null;
let macAppScanPromise: Promise<MacAppIndex> | null = null;

let customAppsLoaded = false;
const allowedCustomOpenApps = new Map<string, CustomOpenAppEntry>();

function customOpenAppsAllowlistPath(): string {
  return path.join(userDataRoot(), "goose-note-custom-open-apps.json");
}

function ensureCustomAppsLoaded(): void {
  if (customAppsLoaded) return;
  customAppsLoaded = true;
  try {
    const filePath = customOpenAppsAllowlistPath();
    if (!existsSync(filePath)) return;
    const saved = JSON.parse(readFileSync(filePath, "utf8"));
    if (!Array.isArray(saved)) return;
    for (const item of saved) {
      if (!item || typeof item.path !== "string" || !item.path.trim()) continue;
      const appPath = item.path.trim();
      const kinds = new Set<LocalFolderOpenAppKind>(
        Array.isArray(item.kinds)
          ? item.kinds.filter((k: unknown): k is LocalFolderOpenAppKind =>
              OPEN_APP_KINDS.has(k as LocalFolderOpenAppKind),
            )
          : [],
      );
      if (kinds.size === 0) continue;
      const label =
        typeof item.label === "string" && item.label.trim()
          ? item.label.trim()
          : extractOpenAppNameFromPath(appPath) || appPath;
      allowedCustomOpenApps.set(appPath, {
        id: `${CUSTOM_OPEN_APP_PREFIX}${appPath}`,
        path: appPath,
        label,
        kinds,
      });
    }
  } catch {
    // ignore malformed allowlist
  }
}

function persistCustomAppsAllowlist(): void {
  try {
    const filePath = customOpenAppsAllowlistPath();
    mkdirSync(path.dirname(filePath), { recursive: true });
    const payload = Array.from(allowedCustomOpenApps.values()).map((entry) => ({
      id: entry.id,
      path: entry.path,
      label: entry.label,
      kinds: Array.from(entry.kinds),
    }));
    writeFileSync(filePath, JSON.stringify(payload, null, 2), {
      encoding: "utf8",
      mode: 0o600,
    });
  } catch {
    // ignore
  }
}

function isValidCustomAppPath(appPath: string): boolean {
  if (!appPath || /[\0\r\n]/.test(appPath)) return false;
  const target = appPath.trim();
  if (!target) return false;
  try {
    const info = statSync(target);
    if (process.platform === "darwin") {
      if (target.toLowerCase().endsWith(".app")) {
        return info.isDirectory();
      }
      if (!info.isFile()) return false;
      accessSync(target, constants.X_OK);
      return true;
    }
    if (!info.isFile()) return false;
    if (process.platform !== "win32") {
      accessSync(target, constants.X_OK);
    }
    return true;
  } catch {
    return false;
  }
}

function macApplicationRoots(): Array<{ dir: string; maxDepth: number }> {
  return [
    { dir: "/Applications", maxDepth: 3 },
    { dir: "/System/Applications", maxDepth: 3 },
    { dir: "/System/Applications/Utilities", maxDepth: 2 },
    { dir: "/System/Library/CoreServices", maxDepth: 2 },
    { dir: path.join(homedir(), "Applications"), maxDepth: 3 },
    {
      dir: path.join(
        homedir(),
        "Library",
        "Application Support",
        "JetBrains",
        "Toolbox",
        "apps",
      ),
      maxDepth: 4,
    },
  ];
}

function execFileTextAsync(cmd: string, args: string[]): Promise<string | null> {
  return new Promise((resolve) => {
    execFile(cmd, args, { encoding: "utf8", timeout: 2000 }, (err, stdout) => {
      resolve(err ? null : String(stdout || ""));
    });
  });
}

function extractPlistStringValue(xml: string, key: string): string | null {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = xml.match(
    new RegExp(
      `<key>\\s*${escapedKey}\\s*<\\/key>\\s*<string>\\s*([^<]+?)\\s*<\\/string>`,
      "i",
    ),
  );
  return match ? match[1].trim() : null;
}

async function readMacAppPlistMeta(
  appPath: string,
): Promise<{ bundleId: string | null; displayName: string | null }> {
  const plistPath = path.join(appPath, "Contents", "Info.plist");
  try {
    const buf = await readFile(plistPath);
    const xml =
      buf.subarray(0, 6).toString("ascii") === "bplist"
        ? await execFileTextAsync("plutil", ["-convert", "xml1", "-o", "-", plistPath])
        : buf.toString("utf8");
    if (!xml) return { bundleId: null, displayName: null };
    const bundleId = extractPlistStringValue(xml, "CFBundleIdentifier");
    const displayName =
      extractPlistStringValue(xml, "CFBundleDisplayName") ||
      extractPlistStringValue(xml, "CFBundleName");
    return { bundleId, displayName };
  } catch {
    return { bundleId: null, displayName: null };
  }
}

async function scanMacApplications(forceRefresh = false): Promise<MacAppIndex> {
  if (process.platform !== "darwin") {
    return { apps: [], byBundleId: new Map(), byName: new Map() };
  }
  if (forceRefresh) {
    macAppIndexCache = null;
    macAppScanPromise = null;
  }
  if (macAppIndexCache) return macAppIndexCache;
  if (macAppScanPromise) return macAppScanPromise;

  const run = (async () => {
    const visitedDirs = new Set<string>();
    const rawBundles: Array<{ name: string; path: string }> = [];

    const walk = async (dir: string, depth: number, maxDepth: number) => {
      if (depth > maxDepth) return;
      let realDir: string;
      try {
        realDir = await realpath(dir);
      } catch {
        return;
      }
      if (visitedDirs.has(realDir)) return;
      visitedDirs.add(realDir);

      let entries;
      try {
        entries = await readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }

      const subdirs: string[] = [];
      for (const entry of entries) {
        if (entry.name.startsWith(".")) continue;
        const fullPath = path.join(dir, entry.name);
        let isDir = entry.isDirectory();
        if (!isDir && entry.isSymbolicLink()) {
          try {
            isDir = (await stat(fullPath)).isDirectory();
          } catch {
            isDir = false;
          }
        }
        if (!isDir) continue;
        if (entry.name.toLowerCase().endsWith(".app")) {
          rawBundles.push({
            name: entry.name.replace(/\.app$/i, ""),
            path: fullPath,
          });
          continue;
        }
        if (
          /\.(bundle|xpc|framework|mlmodelc|menu|appex|plugin|kext|driver|qlgenerator|mdimporter|prefPane)$/i.test(
            entry.name,
          )
        ) {
          continue;
        }
        if (depth < maxDepth) {
          subdirs.push(fullPath);
        }
      }
      if (subdirs.length > 0) {
        await Promise.all(subdirs.map((sub) => walk(sub, depth + 1, maxDepth)));
      }
    };

    for (const root of macApplicationRoots()) {
      await walk(root.dir, 1, root.maxDepth);
    }

    const uniqueBundles: Array<{ name: string; path: string }> = [];
    const seenPaths = new Set<string>();
    for (const item of rawBundles) {
      if (seenPaths.has(item.path)) continue;
      seenPaths.add(item.path);
      uniqueBundles.push(item);
    }

    const apps = await Promise.all(
      uniqueBundles.map(async (item): Promise<ScannedMacApp> => {
        const meta = await readMacAppPlistMeta(item.path);
        return {
          name: item.name,
          path: item.path,
          bundleId: meta.bundleId,
          displayName: meta.displayName,
        };
      }),
    );

    const byBundleId = new Map<string, ScannedMacApp>();
    const byName = new Map<string, ScannedMacApp>();
    for (const app of apps) {
      if (app.bundleId) {
        const bid = app.bundleId.toLowerCase();
        if (!byBundleId.has(bid)) byBundleId.set(bid, app);
      }
      const fileKey = app.name.toLowerCase();
      if (!byName.has(fileKey)) byName.set(fileKey, app);
      if (app.displayName) {
        const dispKey = app.displayName.toLowerCase();
        if (!byName.has(dispKey)) byName.set(dispKey, app);
      }
    }

    const index: MacAppIndex = { apps, byBundleId, byName };
    if (apps.length > 0) {
      macAppIndexCache = index;
    }
    return index;
  })();

  macAppScanPromise = run;
  try {
    return await run;
  } finally {
    if (macAppScanPromise === run) {
      macAppScanPromise = null;
    }
  }
}

function getCandidateNames(candidate: LocalFolderOpenAppCandidate): string[] {
  const names = [candidate.appName, ...(candidate.aliases ?? [])]
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim().replace(/\.app$/i, ""));
  return Array.from(new Set(names));
}

function resolveMacAppBundleFromIndex(
  candidate: LocalFolderOpenAppCandidate,
  index: MacAppIndex | null,
): { name: string; bundlePath: string } | null {
  if (!index) return null;
  const bundleIds = candidate.bundleIds ?? [];
  for (const bundleId of bundleIds) {
    if (!bundleId.trim()) continue;
    const match = index.byBundleId.get(bundleId.trim().toLowerCase());
    if (match) return { name: match.name, bundlePath: match.path };
  }
  for (const name of getCandidateNames(candidate)) {
    const match = index.byName.get(name.toLowerCase());
    if (match) return { name: match.name, bundlePath: match.path };
  }
  return null;
}

function getCommandSearchDirs(): string[] {
  const envDirs = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  if (process.platform === "win32") return Array.from(new Set(envDirs));
  const home = homedir();
  const extraDirs = [
    "/opt/homebrew/bin",
    "/opt/homebrew/sbin",
    "/usr/local/bin",
    "/usr/local/sbin",
    path.join(home, ".local", "bin"),
    path.join(home, "bin"),
    "/usr/bin",
    "/bin",
    "/usr/sbin",
    "/sbin",
  ];
  return Array.from(new Set([...envDirs, ...extraDirs]));
}

function findCommandInPath(command: string): string | null {
  if (typeof command !== "string") return null;
  const normalized = command.trim();
  if (!normalized || /[/\\\s]/.test(normalized)) return null;
  if (commandPathCache.has(normalized)) {
    return commandPathCache.get(normalized) ?? null;
  }

  const dirs = getCommandSearchDirs();
  const exts =
    process.platform === "win32"
      ? (process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM")
          .split(";")
          .filter(Boolean)
      : [""];

  let resolved: string | null = null;
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidatePath = path.join(
        dir,
        process.platform === "win32" && !normalized.toLowerCase().endsWith(ext.toLowerCase())
          ? `${normalized}${ext}`
          : normalized,
      );
      try {
        const info = statSync(candidatePath);
        if (!info.isFile()) continue;
        if (process.platform !== "win32") {
          accessSync(candidatePath, constants.X_OK);
        }
        resolved = candidatePath;
        break;
      } catch {
        // continue searching PATH
      }
    }
    if (resolved) break;
  }

  commandPathCache.set(normalized, resolved);
  return resolved;
}

function getCandidatesSignature(candidates: LocalFolderOpenAppCandidate[]): string {
  return candidates
    .map((c) =>
      [
        c.id,
        c.appName,
        (c.aliases ?? []).join("|"),
        (c.bundleIds ?? []).join("|"),
        (c.commands ?? []).join("|"),
        c.kind,
      ].join("~"),
    )
    .join(";;");
}

function spawnDetached(command: string, args: string[]): boolean {
  try {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      shell: false,
    });
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export async function listOpenApps(forceRefresh = false): Promise<OpenApp[]> {
  if (process.platform !== "darwin") return [];
  const index = await scanMacApplications(forceRefresh);
  return [...index.apps]
    .map((app) => ({ name: app.name, path: app.path, bundleId: app.bundleId }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function listAvailableOpenApps(
  candidates: LocalFolderOpenAppCandidate[],
  options?: { forceRefresh?: boolean },
): Promise<LocalFolderOpenAppCandidate[]> {
  if (!Array.isArray(candidates)) return [];
  const forceRefresh = Boolean(options?.forceRefresh);
  const key = `${process.platform}::${getCandidatesSignature(candidates)}`;
  if (forceRefresh) {
    listAvailableOpenAppsCache.clear();
    commandPathCache.clear();
  } else if (listAvailableOpenAppsCache.has(key)) {
    return listAvailableOpenAppsCache.get(key) ?? [];
  }

  const macIndex =
    process.platform === "darwin" ? await scanMacApplications(forceRefresh) : null;

  const resolved: LocalFolderOpenAppCandidate[] = [];
  for (const candidate of candidates) {
    const whitelisted = OPEN_APP_BY_ID.get(candidate?.id);
    if (!whitelisted) continue;

    if (process.platform === "darwin") {
      const macMatch = resolveMacAppBundleFromIndex(whitelisted, macIndex);
      if (macMatch) {
        resolved.push({
          ...whitelisted,
          label: candidate.label || whitelisted.label,
          appName: macMatch.name,
          path: macMatch.bundlePath,
        });
        continue;
      }
    }

    for (const command of whitelisted.commands ?? []) {
      const cmdPath = findCommandInPath(command);
      if (cmdPath) {
        resolved.push({
          ...whitelisted,
          label: candidate.label || whitelisted.label,
          appName: command,
          path: cmdPath,
        });
        break;
      }
    }
  }

  if (resolved.length > 0) {
    listAvailableOpenAppsCache.set(key, resolved);
  }
  return resolved;
}

export function listCustomOpenApps(
  kind: LocalFolderOpenAppKind,
): LocalFolderOpenAppCandidate[] {
  if (!OPEN_APP_KINDS.has(kind)) return [];
  ensureCustomAppsLoaded();
  const items: LocalFolderOpenAppCandidate[] = [];
  for (const entry of allowedCustomOpenApps.values()) {
    if (!entry.kinds.has(kind)) continue;
    if (!isValidCustomAppPath(entry.path)) continue;
    items.push({
      id: entry.id,
      label: entry.label,
      appName: entry.label,
      kind,
      path: entry.path,
      isCustom: true,
    });
  }
  return items;
}

export async function selectCustomOpenApp(
  win: BrowserWindow | null,
  kind: LocalFolderOpenAppKind,
): Promise<LocalFolderOpenAppCandidate | null> {
  if (!OPEN_APP_KINDS.has(kind)) {
    throw new Error("不支持的应用分类");
  }
  ensureCustomAppsLoaded();

  const dialogOptions: Electron.OpenDialogOptions = {
    title: "选择应用",
    properties: ["openFile"],
  };
  if (process.platform === "darwin" && existsSync("/Applications")) {
    dialogOptions.defaultPath = "/Applications";
  } else if (process.platform === "win32") {
    dialogOptions.filters = [
      { name: "应用程序", extensions: ["exe", "cmd", "bat", "lnk"] },
    ];
  }

  const result = win
    ? await dialog.showOpenDialog(win, dialogOptions)
    : await dialog.showOpenDialog(dialogOptions);
  if (result.canceled || result.filePaths.length === 0) return null;

  const rawPath = result.filePaths[0]?.trim() ?? "";
  if (!rawPath) return null;
  if (!isValidCustomAppPath(rawPath)) {
    throw new Error("所选文件不是有效的应用程序或可执行文件");
  }

  let label = extractOpenAppNameFromPath(rawPath) || rawPath;
  if (process.platform === "darwin" && rawPath.toLowerCase().endsWith(".app")) {
    const meta = await readMacAppPlistMeta(rawPath);
    if (meta.displayName) label = meta.displayName;
    const macIndex = await scanMacApplications(false);
    const bundleIdLower = meta.bundleId ? meta.bundleId.toLowerCase() : null;
    const nameLower = path.basename(rawPath).replace(/\.app$/i, "").toLowerCase();
    const preset = ALL_LOCAL_FOLDER_OPEN_APP_CANDIDATES.find((c) => {
      if (c.kind !== kind) return false;
      if (bundleIdLower && c.bundleIds?.some((id) => id.toLowerCase() === bundleIdLower)) {
        return true;
      }
      return getCandidateNames(c).some((n) => n.toLowerCase() === nameLower);
    });
    if (preset) {
      const resolvedPreset = resolveMacAppBundleFromIndex(preset, macIndex);
      if (resolvedPreset && resolvedPreset.bundlePath === rawPath) {
        return {
          ...preset,
          path: resolvedPreset.bundlePath,
        };
      }
    }
  }

  const existing = allowedCustomOpenApps.get(rawPath);
  if (existing) {
    existing.kinds.add(kind);
    existing.label = label || existing.label;
  } else {
    allowedCustomOpenApps.set(rawPath, {
      id: `${CUSTOM_OPEN_APP_PREFIX}${rawPath}`,
      path: rawPath,
      label,
      kinds: new Set([kind]),
    });
  }
  persistCustomAppsAllowlist();

  const saved = allowedCustomOpenApps.get(rawPath)!;
  return {
    id: saved.id,
    label: saved.label,
    appName: saved.label,
    kind,
    path: saved.path,
    isCustom: true,
  };
}

function launchCustomOpenApp(
  appId: string,
  allowedKinds: LocalFolderOpenAppKind[],
  targetPath: string,
): boolean {
  if (!appId.startsWith(CUSTOM_OPEN_APP_PREFIX)) return false;
  ensureCustomAppsLoaded();
  const customPath = appId.slice(CUSTOM_OPEN_APP_PREFIX.length).trim();
  const entry = allowedCustomOpenApps.get(customPath);
  if (!entry) return false;
  if (!allowedKinds.some((k) => entry.kinds.has(k))) return false;
  if (!isValidCustomAppPath(entry.path)) return false;

  if (process.platform === "darwin" && entry.path.toLowerCase().endsWith(".app")) {
    return spawnDetached("/usr/bin/open", ["-a", entry.path, targetPath]);
  }
  return spawnDetached(entry.path, [targetPath]);
}

async function launchWhitelistedApp(
  candidate: LocalFolderOpenAppCandidate | undefined,
  targetPath: string,
): Promise<boolean> {
  if (!candidate) return false;
  if (process.platform === "darwin") {
    const macIndex = await scanMacApplications(false);
    const macMatch = resolveMacAppBundleFromIndex(candidate, macIndex);
    if (macMatch) {
      return spawnDetached("/usr/bin/open", [
        "-a",
        macMatch.bundlePath,
        targetPath,
      ]);
    }
  }

  for (const command of candidate.commands ?? []) {
    const exePath = findCommandInPath(command);
    if (exePath) {
      return spawnDetached(exePath, [targetPath]);
    }
  }
  return false;
}

export async function openWithApp(appId: string, targetPath: string): Promise<boolean> {
  const id = appId.trim();
  if (!id || !targetPath) return false;
  if (id.startsWith(CUSTOM_OPEN_APP_PREFIX)) {
    return launchCustomOpenApp(id, ["file-manager", "editor"], targetPath);
  }
  const candidate = OPEN_APP_BY_ID.get(id);
  if (candidate && candidate.kind !== "terminal") {
    return launchWhitelistedApp(candidate, targetPath);
  }
  if (process.platform === "darwin") {
    return spawnDetached("/usr/bin/open", ["-a", id, targetPath]);
  }
  return false;
}

function resolveDirectoryTarget(targetPath: string): string {
  try {
    const info = statSync(targetPath);
    if (info.isDirectory()) return targetPath;
    return path.dirname(targetPath);
  } catch {
    return targetPath;
  }
}

export async function openTerminalAtPath(
  targetPath: string,
  terminalId?: string,
): Promise<boolean> {
  if (!targetPath) return false;
  const dir = resolveDirectoryTarget(targetPath);
  const id = typeof terminalId === "string" ? terminalId.trim() : "";

  if (!id) {
    if (process.platform === "darwin") {
      return launchWhitelistedApp(OPEN_APP_BY_ID.get("terminal"), dir);
    }
    if (process.platform === "win32") {
      const cmdExe = findCommandInPath("cmd.exe") || "cmd.exe";
      return spawnDetached(cmdExe, ["/c", "start", "", "cmd.exe", "/K", "cd", "/d", dir]);
    }
    const linuxTerm =
      findCommandInPath("x-terminal-emulator") ||
      findCommandInPath("gnome-terminal") ||
      findCommandInPath("konsole");
    return linuxTerm ? spawnDetached(linuxTerm, [dir]) : false;
  }

  if (id.startsWith(CUSTOM_OPEN_APP_PREFIX)) {
    return launchCustomOpenApp(id, ["terminal"], dir);
  }

  const candidate = OPEN_APP_BY_ID.get(id);
  if (!candidate || candidate.kind !== "terminal") {
    return false;
  }
  return launchWhitelistedApp(candidate, dir);
}
