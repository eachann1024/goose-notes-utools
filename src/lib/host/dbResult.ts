import type { HostDoc, HostPutResult, HostRemoveResult } from "./types";

const WEB_DB_STORAGE_KEY = "goose-note:web-db";

interface RawHostDbWriteResult {
  id?: unknown;
  ok?: unknown;
  rev?: unknown;
  error?: unknown;
  name?: unknown;
  message?: unknown;
}

function formatHostDbError(raw: RawHostDbWriteResult): unknown {
  if (raw.error && raw.error !== true) return raw.error;
  if (typeof raw.message === "string" && raw.message.trim()) {
    return typeof raw.name === "string" && raw.name.trim()
      ? `${raw.name}: ${raw.message}`
      : raw.message;
  }
  if (typeof raw.name === "string" && raw.name.trim()) return raw.name;
  return raw.error ?? "unknown host db error";
}

/**
 * Normalize raw uTools / PouchDB write results (`put`, `remove`, `postAttachment`)
 * at the host boundary. PouchDB reports failures as `{ error: true, name, message }`
 * without an `ok` property, so callers must never treat `ok !== false` as success.
 */
export function normalizeHostDbWriteResult(
  id: string,
  raw: unknown,
): HostPutResult {
  if (!raw || typeof raw !== "object") {
    return { id, ok: false, error: "empty host db response" };
  }
  const record = raw as RawHostDbWriteResult;
  const resolvedId = typeof record.id === "string" && record.id ? record.id : id;
  if (record.ok === true && !record.error) {
    return {
      id: resolvedId,
      ok: true,
      ...(typeof record.rev === "string" ? { rev: record.rev } : {}),
    };
  }
  return {
    id: resolvedId,
    ok: false,
    error: formatHostDbError(record),
  };
}

export function normalizeHostDbRemoveResult(
  id: string,
  raw: unknown,
): HostRemoveResult {
  const normalized = normalizeHostDbWriteResult(id, raw);
  return normalized.ok
    ? { id: normalized.id, ok: true }
    : { id: normalized.id, ok: false, error: normalized.error };
}

export function readWebDb(): Record<string, HostDoc<unknown>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(WEB_DB_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeWebDb(
  db: Record<string, HostDoc<unknown>>,
): { ok: true } | { ok: false; error: unknown } {
  if (typeof window === "undefined") {
    return { ok: false, error: "window unavailable" };
  }
  try {
    window.localStorage.setItem(WEB_DB_STORAGE_KEY, JSON.stringify(db));
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

export function nextWebRev(current?: string): string {
  const rev = Number(String(current || "0").split("-")[0] || 0) + 1;
  return `${rev}-${Date.now().toString(36)}`;
}
