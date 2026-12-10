import {
  SETTINGS_TABS,
  SETTINGS_APPS_BANNER_ID,
} from "./settings-dialog/configuration";
import { HostAdapter } from "@/lib/host/adapter";
import { createSettingsDataTransferActions } from "./settings-dialog/dataTransfer";
import { clearCurrentContent } from "./settings-dialog/contentReset";
import { createSettingsBackupRestoreActions } from "./settings-dialog/backupRestore";
import {
  createDefaultNotebook,
  createSettingsResetToDefaults,
  resetAuxiliaryAppState,
} from "./settings-dialog/resetDefaults";
import { renderRecommendedAppsBanner } from "./settings-dialog/recommendedApps";
import { renderResetConfirmation } from "./settings-dialog/resetConfirmation";
import { SettingsAppearance } from "./SettingsAppearance";
import { SettingsGeneral } from "./SettingsGeneral";
import { SettingsShortcuts } from "./settings/SettingsShortcuts";
import { SettingsLocalFolder } from "./SettingsLocalFolder";
import { SettingsDataPanel } from "./settings/SettingsDataPanel";
import { SettingsAI } from "./SettingsAI";
import { SettingsScaffold } from "./settings/SettingsScaffold";
import {
  SETTINGS_ROW_CLASS,
  SettingsIconWell,
  SettingsSectionCard,
} from "./settings/SettingsSectionCard";
import type { SettingsTab } from "./settings/types";
import {
  isTelemetryEnabled,
  setTelemetryEnabled,
  subscribeTelemetry,
  telemetryPreview,
  TELEMETRY_DISCLOSURE,
} from "@/lib/telemetry";
import { useShallow } from "zustand/react/shallow";
import { useNotebooks, sortNotebooksByOrder } from "@/stores/useNotebooks";
import { useSettings } from "@/stores/useSettings";
import { effectiveSingleTabMode } from "@/lib/tabMode";
import { useTabs } from "@/stores/useTabs";
import { usePersistentDismissState } from "@/hooks/usePersistentDismissState";
import type { ExportOptions } from "@/lib/export";
import { FeedbackPanel } from "@/components/FeedbackSheet";
import { useFeedbackUnread } from "@/lib/feedback";
import * as LucideIcons from "lucide-react";
import { toast } from "@/components/ui/sonner";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 懒加载首挂时要显示的页签（挂载前派发的 settings-tab-change 事件收不到）。 */
  initialTab?: SettingsTab;
}

function GeneralTabPanel({
  telemetryEnabled,
  onOpenTelemetryPreview,
}: {
  telemetryEnabled: boolean;
  onOpenTelemetryPreview: () => void;
}) {
  const {
    searchProviders,
    toggleSearchProvider,
    reorderSearchProviders,
    addCustomSearchProvider,
    updateCustomSearchProvider,
    removeCustomSearchProvider,
    autoOpenLastNote,
    setAutoOpenLastNote,
    singleTabMode,
    setSingleTabMode,
    showRecentInSearch,
    setShowRecentInSearch,
    customActions,
    addCustomAction,
    updateCustomAction,
    removeCustomAction,
    notebookDropdownHoverExpand,
    setNotebookDropdownHoverExpand,
  } = useSettings(
    useShallow((s) => ({
      searchProviders: s.searchProviders,
      toggleSearchProvider: s.toggleSearchProvider,
      reorderSearchProviders: s.reorderSearchProviders,
      addCustomSearchProvider: s.addCustomSearchProvider,
      updateCustomSearchProvider: s.updateCustomSearchProvider,
      removeCustomSearchProvider: s.removeCustomSearchProvider,
      autoOpenLastNote: s.privacy.autoOpenLastNote,
      setAutoOpenLastNote: s.setAutoOpenLastNote,
      singleTabMode: s.singleTabMode,
      setSingleTabMode: s.setSingleTabMode,
      showRecentInSearch: s.showRecentInSearch,
      setShowRecentInSearch: s.setShowRecentInSearch,
      customActions: s.customActions,
      addCustomAction: s.addCustomAction,
      updateCustomAction: s.updateCustomAction,
      removeCustomAction: s.removeCustomAction,
      notebookDropdownHoverExpand: s.notebookDropdownHoverExpand,
      setNotebookDropdownHoverExpand: s.setNotebookDropdownHoverExpand,
    })),
  );

  return (
    <div className="space-y-4">
      <SettingsGeneral
        searchProviders={searchProviders}
        toggleSearchProvider={toggleSearchProvider}
        reorderSearchProviders={reorderSearchProviders}
        addCustomSearchProvider={addCustomSearchProvider}
        updateCustomSearchProvider={updateCustomSearchProvider}
        removeCustomSearchProvider={removeCustomSearchProvider}
        autoOpenLastNote={autoOpenLastNote}
        setAutoOpenLastNote={setAutoOpenLastNote}
        singleTabMode={effectiveSingleTabMode(singleTabMode)}
        setSingleTabMode={(enabled) => {
          setSingleTabMode(enabled);
          if (enabled) {
            useTabs.getState().collapseToActiveTab();
            toast.success("已开启极简工作区");
          }
        }}
        showRecentInSearch={showRecentInSearch}
        setShowRecentInSearch={setShowRecentInSearch}
        notebookDropdownHoverExpand={notebookDropdownHoverExpand}
        setNotebookDropdownHoverExpand={setNotebookDropdownHoverExpand}
        customActions={customActions}
        addCustomAction={addCustomAction}
        updateCustomAction={updateCustomAction}
        removeCustomAction={removeCustomAction}
      />

      <SettingsSectionCard
        title="隐私与统计"
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-[10px]"
            onClick={onOpenTelemetryPreview}
          >
            查看上报内容
          </Button>
        }
      >
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.BarChart2 className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label
                htmlFor="telemetry-enabled"
                className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
              >
                发送匿名使用统计
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                {TELEMETRY_DISCLOSURE.summary}
              </p>
            </div>
          </div>
          <Switch
            id="telemetry-enabled"
            checked={telemetryEnabled}
            onCheckedChange={(checked) => {
              setTelemetryEnabled(checked);
            }}
          />
        </div>
        <details className="mt-2 rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          <summary className="cursor-pointer select-none font-medium text-foreground">
            发送的内容
          </summary>
          <div className="mt-2 space-y-2">
            <p>
              <span className="font-medium text-foreground">上报域名：</span>
              {TELEMETRY_DISCLOSURE.host}
            </p>
            <p>
              <span className="font-medium text-foreground">用途：</span>
              {TELEMETRY_DISCLOSURE.purpose}
            </p>
            <div>
              <span className="font-medium text-foreground">发送字段：</span>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {TELEMETRY_DISCLOSURE.fields.map((field) => (
                  <li key={field}>{field}</li>
                ))}
              </ul>
            </div>
            <p>
              <span className="font-medium text-foreground">绝不发送：</span>
              {TELEMETRY_DISCLOSURE.never}
            </p>
            <p>
              <span className="font-medium text-foreground">隐私政策：</span>
              <button
                type="button"
                onClick={() => {
                  HostAdapter.openUrl("https://goose.cooool.top/privacy/", false);
                }}
                className="text-primary underline underline-offset-2 hover:opacity-80"
              >
                https://goose.cooool.top/privacy/
              </button>
            </p>
          </div>
        </details>
        <p className="mt-2 px-1 text-xs leading-relaxed text-muted-foreground">
          联网说明：默认离线运行，不主动连接外部服务器。仅在你主动使用 AI
          对话/联网搜索（访问所选模型服务商或自定义域名）、WebDAV
          备份（访问你配置的服务器域名）、笔记外链图片（访问图片所在域名）、同意开启匿名统计/错误上报，或主动使用「反馈」（首次发送时在本地生成随机匿名标识，仅在发送或打开反馈页时携带该标识访问
          feedback-api.cooool.top 拉取回复，关闭窗口即停止）时产生网络请求。
        </p>
      </SettingsSectionCard>
    </div>
  );
}

function ShortcutsTabPanel() {
  const {
    closeTabShortcut,
    setCloseTabShortcut,
    searchPanelCloseShortcut,
    setSearchPanelCloseShortcut,
    appShortcuts,
    setAppShortcut,
    resetAppShortcuts,
    singleTabMode,
  } = useSettings(
    useShallow((s) => ({
      closeTabShortcut: s.closeTabShortcut,
      setCloseTabShortcut: s.setCloseTabShortcut,
      searchPanelCloseShortcut: s.searchPanelCloseShortcut,
      setSearchPanelCloseShortcut: s.setSearchPanelCloseShortcut,
      appShortcuts: s.appShortcuts,
      setAppShortcut: s.setAppShortcut,
      resetAppShortcuts: s.resetAppShortcuts,
      singleTabMode: s.singleTabMode,
    })),
  );

  return (
    <SettingsShortcuts
      closeTabShortcut={closeTabShortcut}
      setCloseTabShortcut={setCloseTabShortcut}
      searchPanelCloseShortcut={searchPanelCloseShortcut}
      setSearchPanelCloseShortcut={setSearchPanelCloseShortcut}
      appShortcuts={appShortcuts}
      setAppShortcut={setAppShortcut}
      resetAppShortcuts={resetAppShortcuts}
      singleTabMode={effectiveSingleTabMode(singleTabMode)}
    />
  );
}

function LocalFolderTabPanel() {
  const {
    localFolderFileManager,
    setLocalFolderFileManager,
    localFolderExternalEditor,
    setLocalFolderExternalEditor,
    localFolderTerminal,
    setLocalFolderTerminal,
    localFolderHiddenFolders,
    setLocalFolderHiddenFolders,
  } = useSettings(
    useShallow((s) => ({
      localFolderFileManager: s.localFolderFileManager,
      setLocalFolderFileManager: s.setLocalFolderFileManager,
      localFolderExternalEditor: s.localFolderExternalEditor,
      setLocalFolderExternalEditor: s.setLocalFolderExternalEditor,
      localFolderTerminal: s.localFolderTerminal,
      setLocalFolderTerminal: s.setLocalFolderTerminal,
      localFolderHiddenFolders: s.localFolderHiddenFolders,
      setLocalFolderHiddenFolders: s.setLocalFolderHiddenFolders,
    })),
  );

  return (
    <SettingsLocalFolder
      localFolderFileManager={localFolderFileManager}
      setLocalFolderFileManager={setLocalFolderFileManager}
      localFolderExternalEditor={localFolderExternalEditor}
      setLocalFolderExternalEditor={setLocalFolderExternalEditor}
      localFolderTerminal={localFolderTerminal}
      setLocalFolderTerminal={setLocalFolderTerminal}
      localFolderHiddenFolders={localFolderHiddenFolders}
      setLocalFolderHiddenFolders={setLocalFolderHiddenFolders}
    />
  );
}

function AppearanceTabPanel() {
  const {
    theme,
    setTheme,
    accentColor,
    setAccentColor,
    codeStyle,
    setCodeStyle,
    customFonts,
    setCustomLabel,
    setCustomFont,
    uiFontSize,
    setUIFontSize,
    sidebarFontSize,
    increaseSidebarFontSize,
    decreaseSidebarFontSize,
    editorFontSize,
    increaseEditorFontSize,
    decreaseEditorFontSize,
    hideExpandArrows,
    setHideExpandArrows,
    randomIconOnCreate,
    setRandomIconOnCreate,
  } = useSettings(
    useShallow((s) => ({
      theme: s.theme,
      setTheme: s.setTheme,
      accentColor: s.accentColor,
      setAccentColor: s.setAccentColor,
      codeStyle: s.codeStyle,
      setCodeStyle: s.setCodeStyle,
      customFonts: s.customFonts,
      setCustomLabel: s.setCustomLabel,
      setCustomFont: s.setCustomFont,
      uiFontSize: s.uiFontSize,
      setUIFontSize: s.setUIFontSize,
      sidebarFontSize: s.sidebarFontSize,
      increaseSidebarFontSize: s.increaseSidebarFontSize,
      decreaseSidebarFontSize: s.decreaseSidebarFontSize,
      editorFontSize: s.editorFontSize,
      increaseEditorFontSize: s.increaseEditorFontSize,
      decreaseEditorFontSize: s.decreaseEditorFontSize,
      hideExpandArrows: s.hideExpandArrows,
      setHideExpandArrows: s.setHideExpandArrows,
      randomIconOnCreate: s.randomIconOnCreate,
      setRandomIconOnCreate: s.setRandomIconOnCreate,
    })),
  );

  return (
    <SettingsAppearance
      theme={theme}
      setTheme={setTheme}
      accentColor={accentColor}
      setAccentColor={setAccentColor}
      codeStyle={codeStyle}
      setCodeStyle={setCodeStyle}
      customFonts={customFonts}
      setCustomLabel={setCustomLabel}
      setCustomFont={setCustomFont}
      uiFontSize={uiFontSize}
      setUIFontSize={setUIFontSize}
      sidebarFontSize={sidebarFontSize}
      increaseSidebarFontSize={increaseSidebarFontSize}
      decreaseSidebarFontSize={decreaseSidebarFontSize}
      editorFontSize={editorFontSize}
      increaseEditorFontSize={increaseEditorFontSize}
      decreaseEditorFontSize={decreaseEditorFontSize}
      hideExpandArrows={hideExpandArrows}
      setHideExpandArrows={setHideExpandArrows}
      randomIconOnCreate={randomIconOnCreate}
      setRandomIconOnCreate={setRandomIconOnCreate}
    />
  );
}

function AITabPanel() {
  const {
    ai,
    setAIEnabled,
    setAIReadGlobalPrompt,
    setAIReadLocalSkills,
    setAISelectedModelId,
    saveAICustomConfig,
  } = useSettings(
    useShallow((s) => ({
      ai: s.ai,
      setAIEnabled: s.setAIEnabled,
      setAIReadGlobalPrompt: s.setAIReadGlobalPrompt,
      setAIReadLocalSkills: s.setAIReadLocalSkills,
      setAISelectedModelId: s.setAISelectedModelId,
      saveAICustomConfig: s.saveAICustomConfig,
    })),
  );

  return (
    <SettingsAI
      ai={ai}
      enabled={ai.enabled}
      setEnabled={setAIEnabled}
      setReadGlobalPrompt={setAIReadGlobalPrompt}
      setReadLocalSkills={setAIReadLocalSkills}
      selectedModelId={ai.selectedModelId}
      setSelectedModelId={setAISelectedModelId}
      saveCustomConfig={saveAICustomConfig}
    />
  );
}

export function SettingsDialog({
  open,
  onOpenChange,
  initialTab,
}: SettingsDialogProps) {
  useEffect(() => {
    document.body.toggleAttribute("data-goose-settings-open", open);

    return () => {
      document.body.removeAttribute("data-goose-settings-open");
    };
  }, [open]);

  const unreadFeedback = useFeedbackUnread();
  const notebooks = useNotebooks((s) => s.notebooks);
  const createNotebook = useNotebooks((s) => s.createNotebook);
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    initialTab ?? "general",
  );
  const prevOpenRef = useRef(open);

  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (open && !wasOpen) {
      if (initialTab) {
        setActiveTab(initialTab);
      } else if (activeTab === "feedback") {
        setActiveTab("general");
      }
    }
  }, [open, initialTab, activeTab]);

  useEffect(() => {
    const handleTabChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ tab?: SettingsTab }>;
      if (customEvent.detail?.tab) {
        setActiveTab(customEvent.detail.tab);
      }
    };

    window.addEventListener("goose-note:settings-tab-change", handleTabChange);
    return () => {
      window.removeEventListener(
        "goose-note:settings-tab-change",
        handleTabChange,
      );
    };
  }, []);

  // 数据管理状态
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [format, setFormat] = useState<ExportOptions["format"]>("md");
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetInput, setResetInput] = useState("");
  const [resetting, setResetting] = useState(false);
  const [telemetryEnabled, setTelemetryEnabledState] = useState(() =>
    isTelemetryEnabled(),
  );
  const [telemetryPreviewOpen, setTelemetryPreviewOpen] = useState(false);
  const [telemetrySnapshot, setTelemetrySnapshot] = useState<
    ReturnType<typeof telemetryPreview> | null
  >(null);

  useEffect(() => {
    if (!open) return;
    const syncTelemetry = () => {
      setTelemetryEnabledState(isTelemetryEnabled());
      if (telemetryPreviewOpen) {
        setTelemetrySnapshot(telemetryPreview());
      }
    };
    syncTelemetry();
    return subscribeTelemetry(syncTelemetry);
  }, [open, telemetryPreviewOpen]);

  const {
    visible: appsBannerVisible,
    dismiss: dismissAppsBanner,
    reset: resetAppsBanner,
  } = usePersistentDismissState(SETTINGS_APPS_BANNER_ID);

  const notebookList = useMemo(
    () =>
      sortNotebooksByOrder(notebooks).filter(
        (n) => n.source !== "local-folder",
      ),
    [notebooks],
  );
  const resetPhrase = "我已知晓风险";
  const canReset = resetInput.trim() === resetPhrase;

  const toggleNotebook = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const selectAll = () => {
    if (selectedIds.length === notebookList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(notebookList.map((n) => n.id));
    }
  };
  const { handleExport, handleImport } = createSettingsDataTransferActions({
    selectedIds,
    format,
    createNotebook,
    setExporting,
    setImporting,
  });

  useEffect(() => {
    if (!resetDialogOpen) {
      setResetInput("");
    }
  }, [resetDialogOpen]);
  const { restoreBackupWithRollback } =
    createSettingsBackupRestoreActions(createNotebook);
  const resetSettingsToDefaults =
    createSettingsResetToDefaults(resetAppsBanner);

  const handleReset = async (zipBlob?: Blob) => {
    if (zipBlob) {
      await restoreBackupWithRollback(zipBlob);
      return;
    }
    if (!canReset) return;
    await clearCurrentContent();
    createDefaultNotebook();
    await resetSettingsToDefaults();
    resetAuxiliaryAppState();
    setResetDialogOpen(false);
    onOpenChange(false);
    toast.success("重置成功");
  };

  const handleManualReset = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await handleReset();
    } catch (error) {
      console.error("Reset failed", error);
      toast.error("重置失败", {
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setResetting(false);
    }
  };

  const handleCloseAppsBanner = () => {
    dismissAppsBanner();
  };

  return (
    <>
      <DialogShell
        open={open}
        onOpenChange={onOpenChange}
        layout="fullscreen"
        hideClose
        overlayClassName="bg-transparent backdrop-blur-none"
        contentClassName="border-0 bg-[hsl(var(--goose-shell-bg))]"
        bodyClassName="min-w-0 h-full animate-in fade-in duration-100"
      >
        <SettingsScaffold
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onClose={() => onOpenChange(false)}
          tabs={SETTINGS_TABS}
          badgeTabIds={{ feedback: unreadFeedback }}
          contentLayout={activeTab === "feedback" ? "fill" : "scroll"}
          feedbackBanner={null}
          appsBanner={renderRecommendedAppsBanner({
            appsBannerVisible,
            handleCloseAppsBanner,
          })}
        >
          {activeTab === "general" && (
            <GeneralTabPanel
              telemetryEnabled={telemetryEnabled}
              onOpenTelemetryPreview={() => {
                setTelemetrySnapshot(telemetryPreview());
                setTelemetryPreviewOpen(true);
              }}
            />
          )}

          {activeTab === "shortcuts" && <ShortcutsTabPanel />}

          {activeTab === "local-folder" && <LocalFolderTabPanel />}

          {activeTab === "appearance" && <AppearanceTabPanel />}

          {activeTab === "ai" && <AITabPanel />}

          {activeTab === "data" && (
            <SettingsDataPanel
              importing={importing}
              onImport={handleImport}
              selectedIds={selectedIds}
              notebookList={notebookList}
              onToggleNotebook={toggleNotebook}
              onSelectAll={selectAll}
              format={format}
              onFormatChange={setFormat}
              exporting={exporting}
              onExport={handleExport}
              onOpenResetDialog={() => setResetDialogOpen(true)}
              onResetAndImport={handleReset}
            />
          )}

          {open && activeTab === "feedback" && (
            <FeedbackPanel project="notes" />
          )}
        </SettingsScaffold>
      </DialogShell>

      {renderResetConfirmation({
        resetDialogOpen,
        setResetDialogOpen,
        resetPhrase,
        resetInput,
        setResetInput,
        canReset,
        resetting,
        handleManualReset,
      })}

      <DialogShell
        open={telemetryPreviewOpen}
        onOpenChange={setTelemetryPreviewOpen}
        title="上报内容预览"
      >
        <div className="space-y-4 px-6 pt-4 pb-6">
          <pre
            data-testid="telemetry-preview-json"
            className="max-h-[60vh] overflow-auto rounded-[12px] border border-border/70 bg-[hsl(var(--goose-selected-bg)/0.45)] p-3 font-mono text-xs leading-relaxed text-foreground/90 select-text dark:bg-[hsl(var(--foreground)/0.06)]"
          >
            {telemetrySnapshot ? JSON.stringify(telemetrySnapshot, null, 2) : ""}
          </pre>
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              className="rounded-[10px]"
              onClick={() => setTelemetryPreviewOpen(false)}
            >
              关闭
            </Button>
          </div>
        </div>
      </DialogShell>
    </>
  );
}
