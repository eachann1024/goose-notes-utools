import { useRef } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import * as LucideIcons from "lucide-react";
import {
  SettingsIconWell,
  SettingsSectionCard,
} from "./settings/SettingsSectionCard";
import {
  SYSTEM_FILE_MANAGER_IDS,
  SYSTEM_TERMINAL_IDS,
  type SettingsLocalFolderProps,
  SETTINGS_OPTION_ROW_CLASS,
} from "./settings-local-folder/definitions";
import type { LocalFolderOpenAppKind } from "@/lib/local-folder-open-apps";
import { OpenAppField } from "./settings-local-folder/OpenAppField";
import { HiddenFoldersField } from "./settings-local-folder/HiddenFoldersField";
import { LocalAssetMaintenanceDialog } from "./settings-local-folder/LocalAssetMaintenanceDialog";
import {
  useLocalFolderOpenAppOptions,
  useLocalFolderOpenAppDetection,
} from "./settings-local-folder/useLocalFolderOpenApps";
import { useLocalFolderAssetMaintenance } from "./settings-local-folder/useLocalFolderAssetMaintenance";
import { useLocalFolderHiddenFolders } from "./settings-local-folder/useLocalFolderHiddenFolders";

export function SettingsLocalFolder({
  localFolderFileManager,
  setLocalFolderFileManager,
  localFolderExternalEditor,
  setLocalFolderExternalEditor,
  localFolderTerminal,
  setLocalFolderTerminal,
  localFolderHiddenFolders,
  setLocalFolderHiddenFolders,
}: SettingsLocalFolderProps) {
  const {
    fileManagerOptions,
    setFileManagerOptions,
    editorOptions,
    setEditorOptions,
    terminalOptions,
    setTerminalOptions,
    systemDefaultLabels,
  } = useLocalFolderOpenAppOptions();
  const hiddenFoldersRefreshNonceRef = useRef(0);

  const {
    maintenanceOpen,
    setMaintenanceOpen,
    maintenanceLoading,
    unreferencedAssets,
    scanUnreferencedAssets,
    deleteUnreferencedAssets,
  } = useLocalFolderAssetMaintenance();

  const { handleHiddenFoldersChange } = useLocalFolderHiddenFolders({
    setLocalFolderHiddenFolders,
    hiddenFoldersRefreshNonceRef,
  });

  const {
    detecting,
    detectionError,
    redetect,
    selectOtherApp,
  } = useLocalFolderOpenAppDetection({
    setFileManagerOptions,
    setEditorOptions,
    setTerminalOptions,
  });

  const handleSelectOtherApp = async (
    kind: LocalFolderOpenAppKind,
    onSelect: (value: string) => void,
  ) => {
    const picked = await selectOtherApp(kind);
    if (!picked) return;
    if (
      (kind === "file-manager" && SYSTEM_FILE_MANAGER_IDS.has(picked.id)) ||
      (kind === "terminal" && SYSTEM_TERMINAL_IDS.has(picked.id))
    ) {
      onSelect("");
      return;
    }
    onSelect(picked.id);
  };

  return (
    <div className="space-y-5">
      <h3 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.01em] text-foreground">
        本地文件夹
      </h3>

      <SettingsSectionCard title="打开方式">
        <div className="space-y-2">
          {detectionError && (
            <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--goose-color-danger)]/20 bg-[var(--goose-color-danger-subtle-bg)] px-4 py-2.5 text-xs text-[var(--goose-color-danger)]">
              <div className="flex min-w-0 items-center gap-2">
                <LucideIcons.AlertCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">应用检测失败：{detectionError}</span>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 shrink-0 rounded-[8px] px-2 text-xs text-[var(--goose-color-danger)] transition-none hover:bg-black/5 hover:text-[var(--goose-color-danger)] dark:hover:bg-white/10"
                disabled={detecting}
                onClick={() => void redetect()}
              >
                重新检测
              </Button>
            </div>
          )}
          <OpenAppField
            id="local-folder-file-manager"
            title="文件管理器"
            description="右键打开或显示本地文件时使用。"
            icon={LucideIcons.FolderOpen}
            value={localFolderFileManager}
            onChange={setLocalFolderFileManager}
            defaultLabel={systemDefaultLabels.fileManager}
            options={fileManagerOptions}
            detecting={detecting}
            detectionError={detectionError}
            onRedetect={() => void redetect()}
            onSelectOtherApp={() =>
              void handleSelectOtherApp("file-manager", setLocalFolderFileManager)
            }
          />
          <OpenAppField
            id="local-folder-editor"
            title="编辑器"
            description="右键用外部应用打开文件或文件夹时使用。"
            icon={LucideIcons.SquarePen}
            value={localFolderExternalEditor}
            onChange={setLocalFolderExternalEditor}
            defaultLabel="系统默认"
            options={editorOptions}
            detecting={detecting}
            detectionError={detectionError}
            onRedetect={() => void redetect()}
            onSelectOtherApp={() =>
              void handleSelectOtherApp("editor", setLocalFolderExternalEditor)
            }
          />
          <OpenAppField
            id="local-folder-terminal"
            title="终端"
            description="右键在终端中打开目录时使用。"
            icon={LucideIcons.Terminal}
            value={localFolderTerminal}
            onChange={setLocalFolderTerminal}
            defaultLabel={systemDefaultLabels.terminal}
            options={terminalOptions}
            detecting={detecting}
            detectionError={detectionError}
            onRedetect={() => void redetect()}
            onSelectOtherApp={() =>
              void handleSelectOtherApp("terminal", setLocalFolderTerminal)
            }
          />
        </div>
      </SettingsSectionCard>

      <SettingsSectionCard title="显示">
        <HiddenFoldersField
          folders={localFolderHiddenFolders}
          onChange={handleHiddenFoldersChange}
        />
      </SettingsSectionCard>

      <SettingsSectionCard title="存储维护">
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label className="block text-[14px] font-medium leading-[1.35] text-foreground">
                清理未引用静态资源
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                扫描页面同级 assets 目录及根 assets 兼容目录。会读取全部
                Markdown（含隐藏目录中的笔记），避免把仍在使用的图片标成未引用。
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="shrink-0 transition-none hover:border-[var(--goose-context-row-ring)] active:bg-[var(--goose-surface-active)]"
            onClick={() => void scanUnreferencedAssets()}
          >
            扫描资源
          </Button>
        </div>
      </SettingsSectionCard>

      <LocalAssetMaintenanceDialog
        open={maintenanceOpen}
        onOpenChange={setMaintenanceOpen}
        assets={unreferencedAssets}
        loading={maintenanceLoading}
        onDelete={deleteUnreferencedAssets}
      />
    </div>
  );
}
