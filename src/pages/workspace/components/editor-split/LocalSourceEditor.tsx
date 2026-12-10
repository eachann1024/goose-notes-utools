import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type UIEvent,
} from "react";
import type { Page } from "@/types";
import { usePages } from "@/stores/usePages";
import { toast } from "@/components/ui/sonner";
import {
  markSelfWrite,
  updateSnapshotAfterWrite,
  updateSnapshotStat,
} from "@/lib/local-md-snapshot";

const SOURCE_SAVE_DEBOUNCE_MS = 600;

interface LocalSourceEditorProps {
  page: Page;
}

async function readLocalText(filePath: string): Promise<string> {
  const fs = window.gooseFs;
  if (!fs) {
    throw new Error("当前环境不支持读取本地文件");
  }
  const text = fs.readFileAsync
    ? await fs.readFileAsync(filePath)
    : fs.readFile(filePath);
  if (typeof text !== "string") {
    throw new Error("无法读取文件内容");
  }
  return text;
}

export function LocalSourceEditor({ page }: LocalSourceEditorProps) {
  const pageId = page.id;
  const filePath = page.localFilePath ?? "";
  const readOnly = Boolean(page.isLocked || page.trashedAt);

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const gutterRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const latestTextRef = useRef("");
  const dirtyRef = useRef(false);
  const loadedRef = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());

  const flushWrite = useCallback(async () => {
    if (!dirtyRef.current || !filePath) return;
    const textToSave = latestTextRef.current;

    const next = writeChainRef.current
      .catch(() => {})
      .then(async () => {
        const fs = window.gooseFs;
        if (!fs) {
          toast.error("当前环境不支持写入本地文件");
          return;
        }
        markSelfWrite(filePath);
        const ok = fs.writeFileAsync
          ? await fs.writeFileAsync(filePath, textToSave)
          : fs.writeFile(filePath, textToSave);
        if (!ok) {
          throw new Error("写入文件失败");
        }
        updateSnapshotAfterWrite(filePath, textToSave);
        void fs.statAsync
          ?.(filePath)
          .then((stat) => {
            if (stat) updateSnapshotStat(filePath, stat);
          })
          .catch(() => {});

        if (latestTextRef.current === textToSave) {
          dirtyRef.current = false;
        }
      })
      .catch((error) => {
        console.error("[local-source] write failed:", error);
        toast.error("保存源码失败，请检查文件权限或是否被占用");
      });

    writeChainRef.current = next;
    await next;
  }, [filePath]);

  useEffect(() => {
    let cancelled = false;
    loadedRef.current = false;
    dirtyRef.current = false;
    latestTextRef.current = "";

    void (async () => {
      try {
        await usePages.getState().flushPendingLocalSaveByPageId(pageId);
        if (!filePath) {
          throw new Error("未找到本地文件路径");
        }
        const text = await readLocalText(filePath);
        if (cancelled) return;
        latestTextRef.current = text;
        loadedRef.current = true;
        setContent(text);
        setLoading(false);
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : "读取源码失败";
        setLoadError(message);
        setLoading(false);
        toast.error(message);
      }
    })();

    return () => {
      cancelled = true;
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (!loadedRef.current) return;
      void (async () => {
        await flushWrite();
        await usePages.getState().reloadLocalPageFromDisk(pageId);
      })();
    };
  }, [pageId, filePath, flushWrite]);

  useEffect(() => {
    const handleExternalReload = (event: Event) => {
      const detail = (event as CustomEvent<{ pageId?: string }>).detail;
      if (detail?.pageId !== pageId || !filePath) return;
      if (dirtyRef.current) {
        toast.warning("文件已被外部修改，当前有未保存的源码改动");
        return;
      }
      void readLocalText(filePath)
        .then((text) => {
          if (dirtyRef.current) return;
          latestTextRef.current = text;
          setContent(text);
        })
        .catch(() => {});
    };

    window.addEventListener(
      "goose-note:reload-active-editor",
      handleExternalReload,
    );
    return () => {
      window.removeEventListener(
        "goose-note:reload-active-editor",
        handleExternalReload,
      );
    };
  }, [pageId, filePath]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = e.target.value;
    setContent(nextText);
    latestTextRef.current = nextText;
    dirtyRef.current = true;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      void flushWrite();
    }, SOURCE_SAVE_DEBOUNCE_MS);
  };

  const handleScroll = (e: UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const lineCount = useMemo(
    () => (content ? content.split("\n").length : 1),
    [content],
  );
  // 行号合成一个文本节点，按行数缓存：每次按键不再重建/比对成千上万个 div。
  const lineNumbersText = useMemo(
    () => Array.from({ length: lineCount }, (_, index) => index + 1).join("\n"),
    [lineCount],
  );

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-[hsl(var(--goose-editor-bg))]">
      {loading ? (
        <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          正在读取源码…
        </div>
      ) : loadError ? (
        <div className="flex flex-1 items-center justify-center px-6 text-sm text-muted-foreground">
          {loadError}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 overflow-hidden font-mono text-[13.5px] leading-[1.75]">
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-14 shrink-0 select-none overflow-hidden whitespace-pre py-6 pr-4 text-right tabular-nums text-muted-foreground/70"
          >
            {lineNumbersText}
          </div>
          <textarea
            ref={textareaRef}
            aria-label="Markdown 源码编辑器"
            value={content}
            readOnly={readOnly}
            wrap="off"
            spellCheck={false}
            onChange={handleChange}
            onScroll={handleScroll}
            className="min-h-0 flex-1 resize-none overflow-auto whitespace-pre border-0 bg-transparent py-6 pr-6 text-foreground outline-none focus:outline-none focus:ring-0"
          />
        </div>
      )}
      <footer className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-border px-5 text-xs text-muted-foreground">
        <span className="min-w-0 truncate" title={filePath}>
          {filePath}
        </span>
        <span className="shrink-0">改动会直接保存到这个文件</span>
      </footer>
    </div>
  );
}
