import { renderNotebookIcon } from "./notebookUtils";
import { IconSelector } from "@/pages/workspace/components/shared/IconSelector";
import { AlertTriangle, Save } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useResetAfterClose } from "@/components/ui/useResetAfterClose";

interface NotebookEditDialogProps {
  open: boolean;
  notebookId: string;
  name: string;
  confirmName: string;
  icon: string;
  excludeFromGlobalSearch?: boolean;
  openDeleteConfirm?: boolean;
  isLocalFolder?: boolean;
  onOpenChange: (open: boolean) => void;
  onNameChange: (name: string) => void;
  onIconChange: (icon: string) => void;
  onExcludeFromGlobalSearchChange: (value: boolean) => void;
  onSave: () => void;
  onDelete: () => void;
}

export function NotebookEditDialog({
  open,
  notebookId,
  name,
  confirmName,
  icon,
  excludeFromGlobalSearch = false,
  openDeleteConfirm = false,
  isLocalFolder = false,
  onOpenChange,
  onNameChange,
  onIconChange,
  onExcludeFromGlobalSearchChange,
  onSave,
  onDelete,
}: NotebookEditDialogProps) {
  const editDialogContentRef = useRef<HTMLDivElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  useResetAfterClose(open, () => {
    setShowDeleteConfirm(false);
    setDeleteConfirmInput("");
  });

  useEffect(() => {
    if (open) {
      setShowDeleteConfirm(openDeleteConfirm);
    }
  }, [open, openDeleteConfirm]);

  const isDeleteEnabled = deleteConfirmInput === confirmName;

  return (
    <DialogShell
      open={open}
      onOpenChange={onOpenChange}
      layout="fullscreen"
      contentClassName="bg-[hsl(var(--goose-shell-bg))]"
      bodyClassName="relative h-full overflow-y-auto p-6 animate-in fade-in duration-100"
    >
      {/* 内容卡片 */}
      <div ref={editDialogContentRef} className="relative mx-auto w-full max-w-md py-6">
        {/* 标题 */}
        <div className="text-center mb-8">
          {showDeleteConfirm && (
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-[14px] mb-4 bg-[var(--goose-color-danger-subtle-bg)] text-[var(--goose-color-danger)]">
              <AlertTriangle className="w-7 h-7" />
            </div>
          )}
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-foreground mb-1.5">
            {showDeleteConfirm
              ? (isLocalFolder ? "移除本地文件夹" : "永久删除记事本")
              : "编辑记事本"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {showDeleteConfirm
              ? (isLocalFolder ? "仅移除挂载，不会删除磁盘上的文件" : "此操作无法撤销，请谨慎操作")
              : "修改记事本的名称与图标"}
          </p>
        </div>

        {/* 表单卡片 */}
        {showDeleteConfirm ? (
          <div className="rounded-[16px] border border-[var(--goose-clay-card-border)] bg-[hsl(var(--goose-editor-bg))] p-6 shadow-[var(--goose-main-sheet-shadow)] space-y-4">
            <div className="space-y-3">
              <Label
                htmlFor="confirm-delete"
                className="block select-text rounded-[10px] bg-[var(--goose-color-danger-subtle-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--goose-color-danger)]"
              >
                {isLocalFolder ? "确认移除" : "确认删除"} <span className="select-text font-bold text-foreground">{confirmName}</span>
              </Label>
              <Input
                id="confirm-delete"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder={confirmName}
                className="h-12 text-base"
                autoFocus
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  if (openDeleteConfirm) {
                    // 直接删除入口：关闭整个对话框
                    onOpenChange(false);
                  } else {
                    // 编辑进入删除：返回编辑界面
                    setShowDeleteConfirm(false);
                  }
                }}
                className="flex-1 transition-none"
              >
                取消
              </Button>
              <Button
                variant="destructive"
                size="lg"
                onClick={() => {
                  if (!isDeleteEnabled) return;
                  onDelete();
                }}
                disabled={!isDeleteEnabled}
                className="flex-1 transition-none"
              >
                {isLocalFolder ? "确认移除" : "确认删除"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-[16px] border border-[var(--goose-clay-card-border)] bg-[hsl(var(--goose-editor-bg))] p-6 shadow-[var(--goose-main-sheet-shadow)] space-y-5">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-muted-foreground">
                选择图标
              </Label>
              <div className="flex justify-center">
                <Suspense
                  fallback={
                    <Button variant="outline" className="h-16 w-16 text-2xl">
                      ...
                    </Button>
                  }
                >
                  <IconSelector
                    value={icon}
                    onChange={(val) => onIconChange(val || (isLocalFolder ? "FolderOpen" : "BookOpen"))}
                    portalContainerRef={editDialogContentRef}
                  >
                    <Button
                      variant="outline"
                      className="inline-flex h-20 w-20 items-center justify-center p-0 rounded-[16px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] text-foreground shadow-[var(--goose-icon-well-shadow)] transition-none hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)] hover:text-foreground active:bg-[var(--goose-clay-card-active-bg)] [&>span]:flex [&>span]:items-center [&>span]:justify-center"
                    >
                      {renderNotebookIcon(icon, "!h-11 !w-11 stroke-[1.5] text-[2.75rem]")}
                    </Button>
                  </IconSelector>
                </Suspense>
              </div>
            </div>

            <div className="space-y-2.5">
              <Label
                htmlFor="notebook-name"
                className="text-sm font-medium text-muted-foreground"
              >
                记事本名称
              </Label>
              <Input
                id="notebook-name"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="记事本名称"
                className="h-12 text-base"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onSave();
                  }
                }}
              />
            </div>

            <div className="flex items-start justify-between gap-4 rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] px-4 py-3.5 transition-none hover:border-[var(--goose-clay-card-hover-border)] hover:bg-[var(--goose-clay-card-hover-bg)]">
              <div className="min-w-0 space-y-1">
                <Label
                  htmlFor="exclude-from-global-search"
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  不在全局搜索中展示
                </Label>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  开启后，从其他记事本搜「所有记事本」时不会出现该记事本页面；正在该记事本内仍可搜索。
                </p>
              </div>
              <Switch
                id="exclude-from-global-search"
                checked={excludeFromGlobalSearch}
                onCheckedChange={onExcludeFromGlobalSearchChange}
                className="mt-0.5 shrink-0"
              />
            </div>
          </div>
        )}

        {/* 操作按钮 - 编辑模式 */}
        {!showDeleteConfirm && (
          <div className="flex flex-col gap-4 mt-6">
            {/* 删除按钮（至少保留一本） */}
            {notebookId &&
              Object.keys(useNotebooks.getState().notebooks).length > 1 && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full text-muted-foreground transition-none hover:bg-[var(--goose-color-danger-subtle-bg)] hover:text-[var(--goose-color-danger-focus)]"
                >
                  {isLocalFolder ? (
                    <LucideIcons.FolderX className="mr-2 h-4 w-4" />
                  ) : (
                    <LucideIcons.Trash2 className="mr-2 h-4 w-4" />
                  )}
                  {isLocalFolder ? "移除此记事本" : "删除此记事本"}
                </Button>
              )}

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={() => onOpenChange(false)}
                className="h-11 w-full transition-none"
              >
                取消
              </Button>
              <Button
                size="lg"
                onClick={onSave}
                disabled={!notebookId}
                className="h-11 w-full transition-none"
              >
                <Save className="mr-2 h-4 w-4" />
                保存
              </Button>
            </div>
          </div>
        )}
      </div>
    </DialogShell>
  );
}
