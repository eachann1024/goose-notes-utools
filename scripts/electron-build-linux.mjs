#!/usr/bin/env node
import { execSync, spawnSync } from "node:child_process";
import { delimiter, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { platform } from "node:process";

// Linux 桌面端打包：产出 AppImage / deb / rpm（目标在 prepare-electron-pack.mjs 生成的
// electron-builder.yml 中定义）。AppImage 可在 Omarchy / Arch 等发行版直接双击运行。
if (platform !== "linux") {
  console.error("[linux] bun run linux 面向 Linux 打包；当前平台不是 Linux。");
  console.error("       请在目标 Linux 系统（如 Omarchy / Arch）上执行。");
  process.exit(1);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pack = resolve(root, "dist-electron/app-pack");

// 打包前检查应用是否正在运行：旧实例持有数据目录单实例锁（SingletonLock）与挂载的 AppImage，
// 新打包的 AppImage 可能无法覆盖。只提示并退出，不结束进程，避免打断正在编辑的会话。
// 进程名取自可执行文件名并被 Linux 截断到 15 字符：goose-notes-uto 是当前包名，goose-notes 是旧包名。
// 检查是尽力而为：pgrep 无法运行时只告警，继续打包。
function exitIfAppRunning() {
  const result = spawnSync("pgrep", ["-x", "goose-notes|goose-notes-uto"], {
    encoding: "utf8",
  });
  if (result.status === 0) {
    const pids = result.stdout.trim().split(/\n/).join(", ");
    console.error(`[linux] 应用正在运行，占用中（PID: ${pids}）。`);
    console.error("       请保存内容并退出应用后，重新执行 bun run linux。");
    process.exit(1);
  }
  // pgrep 退出码 1 表示没有匹配进程。
  if (result.status !== 1) {
    console.warn(
      "[linux] 无法检查应用是否在运行（继续打包）：",
      result.error?.message || result.stderr?.trim() || `pgrep 退出码 ${result.status}`,
    );
  }
}

exitIfAppRunning();

const env = {
  ...process.env,
  PATH: `${resolve(root, "node_modules/.bin")}${delimiter}${process.env.PATH ?? ""}`,
  CSC_IDENTITY_AUTO_DISCOVERY: "false",
};
console.log("[linux] electron-builder --linux（AppImage / deb / rpm，未签名）");
try {
  execSync("electron-builder --linux", {
    stdio: "inherit",
    env,
    shell: true,
    cwd: pack,
  });
} catch (err) {
  console.error(
    "[linux] electron-builder 打包失败：",
    err.message || String(err),
  );
  process.exit(1);
}
