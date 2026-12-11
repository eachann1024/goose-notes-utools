import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { ImagePlus, MessageSquare, Shield, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { GripTextarea, gripPaint } from "@/components/ui/grip-textarea";
import { isImeKeyboardEvent } from "@/hooks/useImeInput";
import { hostRuntime } from "@/lib/host";
import {
  feedbackFetch,
  feedbackToken,
  loadFeedback,
  type FeedbackMessage,
} from "@/lib/feedback";

const drafts = new Map<
  string,
  {
    message: string;
    contact: string;
    images: File[];
    video: File | null;
    requestId: string;
  }
>();

function Attachment({
  messageId,
  file,
}: {
  messageId: string;
  file: FeedbackMessage["files"][number];
}) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setFailed(false);
    setUrl("");
    const controller = new AbortController();
    let objectUrl = "";
    void (async () => {
      try {
        const response = await feedbackFetch(
          `/api/media/${messageId}/${file.index}`,
          { signal: controller.signal },
          120000,
        );
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    })();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [messageId, file.index, attempt]);
  if (!url)
    return failed ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-[12px] transition-none"
        onClick={() => setAttempt((value) => value + 1)}
      >
        附件加载失败，重试
      </Button>
    ) : (
      <span className="block text-[12px] text-muted-foreground">
        正在加载附件…
      </span>
    );
  return file.kind === "video" ? (
    <video
      src={url}
      controls
      className="max-h-56 max-w-full rounded-[10px] border border-[var(--goose-clay-card-border)]"
      aria-label={file.name}
    />
  ) : (
    <a href={url} target="_blank" rel="noreferrer">
      <img
        src={url}
        alt={file.name}
        className="max-h-56 max-w-full rounded-[10px] border border-[var(--goose-clay-card-border)]"
      />
    </a>
  );
}

export function FeedbackPanel({
  project,
  headerExtra,
}: {
  project: string;
  headerExtra?: ReactNode;
}) {
  const saved = drafts.get(project);
  const [message, setMessage] = useState(saved?.message || "");
  const [contact, setContact] = useState(saved?.contact || "");
  const [images, setImages] = useState<File[]>(saved?.images || []);
  const [video, setVideo] = useState<File | null>(saved?.video || null);
  const requestId = useRef(saved?.requestId || crypto.randomUUID());
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const initialScrollDone = useRef(false);
  const followLatest = useRef(false);
  const revealSent = useRef(false);

  useLayoutEffect(() => {
    const root = viewport.current;
    if (
      root &&
      messages.length > 0 &&
      (!initialScrollDone.current || revealSent.current || followLatest.current)
    ) {
      root.scrollTop = root.scrollHeight;
      initialScrollDone.current = true;
      revealSent.current = false;
      followLatest.current = true;
    }
  }, [messages]);

  const messageNodes = useRef(new Map<string, HTMLDivElement>());
  const seen = useRef(new Set<string>());
  const marking = useRef(false);
  const [readRetry, setReadRetry] = useState(0);
  const draft = useRef({
    message,
    contact,
    images,
    video,
    requestId: requestId.current,
  });
  draft.current = {
    message,
    contact,
    images,
    video,
    requestId: requestId.current,
  };

  function changed() {
    requestId.current = crypto.randomUUID();
  }

  useEffect(
    () => () => {
      drafts.set(project, draft.current);
      controller.current?.abort();
    },
    [project],
  );

  useEffect(() => {
    let active = true;
    const abort = new AbortController();
    const refresh = async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const result = await loadFeedback(project, abort.signal);
        if (active) {
          setMessages(result.messages);
          setStatus("");
        }
      } catch (error) {
        if (active)
          setStatus(
            error instanceof Error ? error.message : "加载失败，请稍后重试",
          );
      } finally {
        if (active) setLoading(false);
      }
    };
    void refresh();
    const timer = setInterval(() => {
      void refresh();
    }, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      abort.abort();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [project]);

  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    let active = true;
    const mark = async () => {
      if (
        marking.current ||
        document.visibilityState !== "visible" ||
        !document.hasFocus()
      )
        return;
      let last: FeedbackMessage | undefined;
      // Only acknowledge the contiguous prefix actually displayed in the viewport.
      for (const entry of messages) {
        if (!seen.current.has(entry.id)) break;
        last = entry;
      }
      if (!last || root.dataset.read === last.id) return;
      marking.current = true;
      try {
        await feedbackFetch("/api/conversation/read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ project, messageId: last.id }),
        });
        if (active) {
          root.dataset.read = last.id;
          await loadFeedback(project);
        }
      } catch {
        /* Keep unread until the server accepts acknowledgement. */
      } finally {
        marking.current = false;
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (document.visibilityState !== "visible" || !document.hasFocus())
          return;
        for (const entry of entries)
          if (
            entry.isIntersecting &&
            entry.target instanceof HTMLElement &&
            entry.target.dataset.messageId
          )
            seen.current.add(entry.target.dataset.messageId);
        void mark();
      },
      { root, threshold: 0.01 },
    );
    messageNodes.current.forEach((node) => observer.observe(node));
    const focused = () => {
      observer.disconnect();
      messageNodes.current.forEach((node) => observer.observe(node));
      void mark();
    };
    window.addEventListener("focus", focused);
    document.addEventListener("visibilitychange", focused);
    const retry = setInterval(() => {
      void mark();
    }, 10000);
    return () => {
      active = false;
      observer.disconnect();
      clearInterval(retry);
      window.removeEventListener("focus", focused);
      document.removeEventListener("visibilitychange", focused);
    };
  }, [messages, project, readRetry]);

  async function sendFeedback() {
    if (sendingRef.current) return;
    if (!message.trim()) {
      setStatus("请输入消息");
      return;
    }
    if (images.some((file) => file.size > 20 * 1024 * 1024)) {
      setStatus("单张图片不能超过 20MB");
      return;
    }
    if (video && video.size > 95 * 1024 * 1024) {
      setStatus("视频不能超过 95MB");
      return;
    }
    sendingRef.current = true;
    setSending(true);
    setStatus("");
    controller.current = new AbortController();
    try {
      const body = new FormData();
      body.set("project", project);
      body.set("token", feedbackToken());
      body.set("requestId", requestId.current);
      body.set("message", message.trim());
      body.set("contact", contact.trim());
      body.set("leave_blank", "");
      const username = hostRuntime.getUser()?.nickname;
      if (username) body.set("username", username);
      images.forEach((file) => body.append("images", file));
      if (video) body.set("video", video);
      const response = await feedbackFetch(
        "/api/feedback",
        { method: "POST", body, signal: controller.current.signal },
        120000,
      );
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!result.ok) throw new Error(result.error || "发送失败，请稍后重试");
      changed();
      draft.current = {
        message: "",
        contact,
        images: [],
        video: null,
        requestId: requestId.current,
      };
      drafts.set(project, draft.current);
      setMessage("");
      setImages([]);
      setVideo(null);
      revealSent.current = true;
      const conversation = await loadFeedback(
        project,
        controller.current.signal,
      );
      setMessages(conversation.messages);
      setReadRetry((value) => value + 1);
    } catch (error) {
      if (!controller.current.signal.aborted)
        setStatus(
          error instanceof Error ? error.message : "网络不通，请稍后重试",
        );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendFeedback();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-[40px] shrink-0 items-center justify-between gap-3 border-b border-[var(--goose-divider-subtle)] px-5 select-none">
        <h2 className="truncate text-[13.5px] font-semibold text-foreground">
          问题反馈
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <span
            className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground"
            title="首次发送时仅在本地生成匿名标识，关闭窗口即停止刷新"
          >
            <Shield className="h-3 w-3 shrink-0" />
            <span>匿名对话 · 仅打开时刷新</span>
          </span>
          {headerExtra}
        </div>
      </div>

      <div
        ref={viewport}
        onScroll={(event) => {
          const root = event.currentTarget;
          followLatest.current =
            root.scrollHeight - root.scrollTop - root.clientHeight < 40;
        }}
        className="min-h-[120px] flex-1 overflow-y-auto px-5 py-4"
        aria-label="反馈聊天记录"
        role="log"
      >
        {!messages.length ? (
          <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 text-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-[11px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] text-muted-foreground shadow-[var(--goose-icon-well-shadow)]">
              <MessageSquare className="h-4 w-4" />
            </div>
            {loading ? (
              <p className="text-[13px] text-muted-foreground">正在加载对话…</p>
            ) : (
              <div className="space-y-1">
                <p className="text-[13.5px] font-medium text-foreground">
                  遇到问题或有新想法，直接说就行
                </p>
                <p className="text-[12px] text-muted-foreground">
                  我们的回复会直接显示在这里，可随时继续聊
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((entry) => (
              <div
                key={entry.id}
                data-message-id={entry.id}
                ref={(node) => {
                  if (node) messageNodes.current.set(entry.id, node);
                  else messageNodes.current.delete(entry.id);
                }}
                className={`flex ${entry.recalled ? "justify-center" : entry.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {entry.recalled ? (
                  <p className="text-[11px] text-muted-foreground">
                    开发者撤回了一条消息
                  </p>
                ) : (
                <div
                  className={`max-w-[82%] space-y-1.5 rounded-[12px] px-3.5 py-2.5 text-[13px] leading-[1.6] ${
                    entry.role === "user"
                      ? "rounded-tr-[4px] bg-primary text-primary-foreground shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
                      : "rounded-tl-[4px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] text-foreground"
                  }`}
                >
                  <time
                    dateTime={entry.at}
                    className={`block text-[11px] ${
                      entry.role === "user"
                        ? "text-primary-foreground opacity-90"
                        : "text-muted-foreground"
                    }`}
                  >
                    {new Date(entry.at).toLocaleString("zh-CN", {
                      month: "numeric",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                  <p className="whitespace-pre-wrap break-words">
                    {entry.message}
                  </p>
                  {entry.files.map((file) => (
                    <Attachment
                      key={file.index}
                      messageId={entry.id}
                      file={file}
                    />
                  ))}
                </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <form ref={formRef} className="shrink-0 px-4 pb-4 pt-2" onSubmit={submit}>
        <div className="rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] p-2.5 focus-within:border-[var(--goose-clay-card-hover-border)]">
          <GripTextarea
            className="block w-full border-0 bg-transparent px-1 py-0.5 text-[13px] leading-[1.6] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
            paint={gripPaint.goose}
            gripLabel="反馈内容"
            minHeight={56}
            maxHeight={220}
            aria-label="反馈内容"
            placeholder="说说遇到的问题，或想要的新功能…"
            value={message}
            maxLength={4000}
            disabled={sending}
            onChange={(event) => {
              changed();
              setMessage(event.target.value);
            }}
            onKeyDown={(event) => {
              if (
                isImeKeyboardEvent(event.nativeEvent) ||
                isImeKeyboardEvent(event)
              ) {
                return;
              }
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
          />

          {images.length > 0 || video ? (
            <div className="mt-2 flex flex-wrap gap-1.5 px-1">
              {images.map((file, index) => (
                <button
                  key={`${file.name}-${index}`}
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    changed();
                    setImages(images.filter((_, i) => i !== index));
                  }}
                  className="inline-flex max-w-[200px] items-center gap-1 rounded-[7px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-2 py-0.5 text-[11.5px] text-foreground transition-none hover:bg-[var(--goose-surface-hover)] active:bg-[var(--goose-surface-active)] disabled:pointer-events-none disabled:opacity-50"
                >
                  <span className="truncate">{file.name}</span>
                  <X className="h-3 w-3 shrink-0 text-muted-foreground" />
                </button>
              ))}
              {video ? (
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => {
                    changed();
                    setVideo(null);
                  }}
                  className="inline-flex max-w-[200px] items-center gap-1 rounded-[7px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-2 py-0.5 text-[11.5px] text-foreground transition-none hover:bg-[var(--goose-surface-hover)] active:bg-[var(--goose-surface-active)] disabled:pointer-events-none disabled:opacity-50"
                >
                  <span className="truncate">{video.name}</span>
                  <X className="h-3 w-3 shrink-0 text-muted-foreground" />
                </button>
              ) : null}
            </div>
          ) : null}

          {status ? (
            <p
              role="status"
              className="mt-1.5 px-1 text-[12px] text-[var(--goose-color-danger)]"
            >
              {status}
            </p>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-[var(--goose-divider-subtle)] pt-2">
            <button
              type="button"
              disabled={sending}
              onClick={() => imageRef.current?.click()}
              className="inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[12px] font-medium text-muted-foreground transition-none hover:bg-[var(--goose-interactive-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5 shrink-0" />
              <span>{images.length > 0 ? `图片 (${images.length})` : "图片"}</span>
            </button>
            <button
              type="button"
              disabled={sending}
              onClick={() => videoRef.current?.click()}
              className="inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[12px] font-medium text-muted-foreground transition-none hover:bg-[var(--goose-interactive-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <Video className="h-3.5 w-3.5 shrink-0" />
              <span>{video ? "视频 (1)" : "视频"}</span>
            </button>
            <input
              aria-label="邮箱（选填）"
              placeholder="邮箱（选填）"
              type="email"
              value={contact}
              disabled={sending}
              onChange={(event) => {
                changed();
                setContact(event.target.value);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  (isImeKeyboardEvent(event.nativeEvent) ||
                    isImeKeyboardEvent(event))
                ) {
                  event.preventDefault();
                }
              }}
              className="h-7 w-[148px] rounded-[7px] border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] px-2 text-[12px] text-foreground placeholder:text-muted-foreground transition-none focus:border-[var(--goose-accent-focus)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:w-[172px]"
            />
            <Button
              className="ml-auto h-7 rounded-[8px] px-3.5 text-[12px] transition-none"
              type="submit"
              disabled={sending}
            >
              {sending ? "发送中…" : "发送"}
            </Button>
          </div>
        </div>

        <input
          ref={imageRef}
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          aria-label="图片，最多 4 张，每张 20MB"
          onChange={(event) => {
            changed();
            setImages(Array.from(event.target.files || []).slice(0, 4));
            event.target.value = "";
          }}
        />
        <input
          ref={videoRef}
          className="sr-only"
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          aria-label="视频，1 个，最大 95MB"
          onChange={(event) => {
            changed();
            setVideo(event.target.files?.[0] || null);
            event.target.value = "";
          }}
        />
      </form>
    </div>
  );
}

export function FeedbackSheet({
  project,
  onClose,
}: {
  project: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        hideClose
        className="flex h-[min(640px,85vh)] max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">问题反馈</DialogTitle>
        <DialogDescription className="sr-only">
          提交问题或建议，并查看开发者回复
        </DialogDescription>
        <FeedbackPanel
          project={project}
          headerExtra={
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-muted-foreground transition-none hover:bg-[var(--goose-interactive-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" />
            </button>
          }
        />
      </DialogContent>
    </Dialog>
  );
}
