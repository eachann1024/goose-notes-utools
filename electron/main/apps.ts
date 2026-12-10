import { existsSync, statSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import {
  LOCAL_FOLDER_EDITOR_CANDIDATES,
  LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
  LOCAL_FOLDER_TERMINAL_CANDIDATES,
  type LocalFolderOpenAppCandidate,
} from "../../src/lib/local-folder-open-apps";

const ALL_OPEN_APP_CANDIDATES: LocalFolderOpenAppCandidate[] = [
  ...LOCAL_FOLDER_FILE_MANAGER_CANDIDATES,
  ...LOCAL_FOLDER_EDITOR_CANDIDATES,
  ...LOCAL_FOLDER_TERMINAL_CANDIDATES,
];

function findCandidate(raw: string): LocalFolderOpenAppCandidate | null {
  const lower = raw.trim().toLowerCase().replace(/\.app$/i, "");
  if (!lower) return null;
  return (
    ALL_OPEN_APP_CANDIDATES.find(
      (c) =>
        c.id.toLowerCase() === lower ||
        c.appName.toLowerCase() === lower ||
        c.aliases?.some((a) => a.toLowerCase() === lower) ||
        c.commands?.some((cmd) => cmd.toLowerCase() === lower),
    ) ?? null
  );
}

function resolveMacAppName(candidate: LocalFolderOpenAppCandidate): string {
  const names = [candidate.appName, ...(candidate.aliases ?? [])];
  for (const name of names) {
    for (const root of macApplicationRoots()) {
      if (existsSync(path.join(root, `${name}.app`))) {
        return name;
      }
    }
    if (existsSync(path.join("/System/Applications", `${name}.app`))) {
      return name;
    }
    if (
      existsSync(
        path.join("/System/Applications/Utilities", `${name}.app`),
      )
    ) {
      return name;
    }
  }
  return candidate.appName;
}

export type OpenApp = { name: string; path: string };

function macApplicationRoots(): string[] {
  return ["/Applications", path.join(homedir(), "Applications")];
}

function spawnDetached(command: string, args: string[]): boolean {
  try {
    const child = spawn(command, args, { detached: true, stdio: "ignore" });
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export async function listOpenApps(): Promise<OpenApp[]> {
  if (process.platform !== "darwin") return [];
  const found = new Map<string, OpenApp>();
  for (const root of macApplicationRoots()) {
    if (!existsSync(root)) continue;
    let entries: string[];
    try {
      entries = await readdir(root);
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.endsWith(".app")) continue;
      const appPath = path.join(root, entry);
      const name = entry.replace(/\.app$/i, "");
      if (!found.has(name.toLowerCase())) {
        found.set(name.toLowerCase(), { name, path: appPath });
      }
    }
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function openWithApp(app: string, targetPath: string): boolean {
  const raw = app.trim();
  if (!raw || !targetPath) return false;
  const candidate = findCandidate(raw);
  if (process.platform === "darwin") {
    const macApp = candidate ? resolveMacAppName(candidate) : raw;
    return spawnDetached("/usr/bin/open", ["-a", macApp, targetPath]);
  }
  if (candidate?.commands?.length) {
    for (const cmd of candidate.commands) {
      if (spawnDetached(cmd, [targetPath])) return true;
    }
  }
  if (process.platform === "win32") {
    return spawnDetached("cmd", ["/c", "start", "", targetPath]);
  }
  return spawnDetached("xdg-open", [targetPath]);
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

export function openTerminalAtPath(
  targetPath: string,
  terminal?: string,
): boolean {
  if (!targetPath) return false;
  const dir = resolveDirectoryTarget(targetPath);
  const rawTerminal = typeof terminal === "string" ? terminal.trim() : "";
  if (rawTerminal) {
    const candidate = findCandidate(rawTerminal);
    if (process.platform === "darwin") {
      const macApp = candidate ? resolveMacAppName(candidate) : rawTerminal;
      return spawnDetached("/usr/bin/open", ["-a", macApp, dir]);
    }
    if (candidate?.commands?.length) {
      for (const cmd of candidate.commands) {
        if (spawnDetached(cmd, [dir])) return true;
      }
    }
  }
  if (process.platform === "darwin") {
    return spawnDetached("/usr/bin/open", ["-a", "Terminal", dir]);
  }
  if (process.platform === "win32") {
    return spawnDetached("cmd", ["/c", "start", "cmd", "/k", `cd /d "${dir}"`]);
  }
  return spawnDetached("x-terminal-emulator", ["--working-directory", dir]);
}
