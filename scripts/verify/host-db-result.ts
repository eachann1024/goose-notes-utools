import { normalizeHostDbWriteResult } from "../../src/lib/host/dbResult.ts";
import { hostRuntime } from "../../src/lib/host/runtime.utools.ts";

export async function run(): Promise<number> {
  let failed = 0;
  const check = (name: string, ok: boolean, detail = "") => {
    console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
    if (!ok) failed += 1;
  };

  const originalWindow = (globalThis as { window?: unknown }).window;

  try {
    // 1. PouchDB / uTools error objects omit `ok` (`ok === undefined`)
    let mockPutResult: unknown = {
      id: "gn:page:1",
      error: true,
      name: "conflict",
      message: "Document update conflict",
    };
    let mockRemoveResult: unknown = {
      id: "gn:page:1",
      error: true,
      name: "not_found",
      message: "missing",
    };
    let mockPostAttachmentResult: unknown = {
      id: "att:1",
      error: true,
      name: "quota_exceeded",
      message: "attachment too large",
    };

    (globalThis as { window?: unknown }).window = {
      utools: {
        db: {
          put: () => mockPutResult,
          remove: () => mockRemoveResult,
          postAttachment: () => mockPostAttachmentResult,
        },
      },
    };

    const conflictPut = hostRuntime.db.put("gn:page:1", { title: "A" }, "1-old");
    check(
      "db.put normalizes PouchDB { error: true } without ok field to ok: false",
      conflictPut.ok === false &&
        conflictPut.error === "conflict: Document update conflict",
      JSON.stringify(conflictPut),
    );

    mockPutResult = undefined;
    const emptyPut = hostRuntime.db.put("gn:page:1", { title: "A" });
    check(
      "db.put normalizes undefined host response to ok: false",
      emptyPut.ok === false && emptyPut.error === "empty host db response",
      JSON.stringify(emptyPut),
    );

    mockPutResult = { id: "gn:page:1", ok: true, rev: "2-abc" };
    const successPut = hostRuntime.db.put("gn:page:1", { title: "A" }, "1-old");
    check(
      "db.put preserves ok: true and rev on valid host response",
      successPut.ok === true && successPut.rev === "2-abc",
      JSON.stringify(successPut),
    );

    const failedRemove = hostRuntime.db.remove("gn:page:1");
    check(
      "db.remove normalizes PouchDB { error: true } to ok: false",
      failedRemove.ok === false && failedRemove.error === "not_found: missing",
      JSON.stringify(failedRemove),
    );

    const failedAttach = await hostRuntime.db.postAttachment(
      "att:1",
      new Uint8Array([1, 2, 3]),
      "image/png",
    );
    check(
      "db.postAttachment normalizes PouchDB { error: true } to ok: false",
      failedAttach.ok === false &&
        failedAttach.error === "quota_exceeded: attachment too large",
      JSON.stringify(failedAttach),
    );

    const contradictory = normalizeHostDbWriteResult("doc:1", {
      id: "doc:1",
      ok: true,
      error: "boom",
    });
    check(
      "normalizeHostDbWriteResult rejects contradictory { ok: true, error }",
      contradictory.ok === false && contradictory.error === "boom",
      JSON.stringify(contradictory),
    );

    // 2. Web fallback localStorage QuotaExceededError must not silently report ok: true
    (globalThis as { window?: unknown }).window = {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error("QuotaExceededError");
        },
      },
    };
    const quotaPut = hostRuntime.db.put("gn:page:2", { title: "Big" });
    check(
      "web fallback db.put returns ok: false when localStorage.setItem throws",
      quotaPut.ok === false &&
        quotaPut.error instanceof Error &&
        quotaPut.error.message === "QuotaExceededError",
      JSON.stringify(quotaPut),
    );
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }

  return failed;
}
