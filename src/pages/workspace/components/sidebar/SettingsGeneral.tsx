import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import * as LucideIcons from "lucide-react";
import {
  type CustomAction,
  type SearchProvider,
} from "@/stores/useSettings";
import { SearchProviderSortableGrid } from "./SearchProviderSortableGrid";
import {
  SETTINGS_ROW_CLASS,
  SettingsIconWell,
  SettingsSectionCard,
} from "./settings/SettingsSectionCard";

interface SettingsGeneralProps {
  searchProviders: SearchProvider[];
  toggleSearchProvider: (id: string) => void;
  reorderSearchProviders: (nextIds: string[]) => void;
  addCustomSearchProvider: (
    provider: Pick<SearchProvider, "name" | "urlTemplate">,
  ) => void;
  updateCustomSearchProvider: (
    id: string,
    provider: Pick<SearchProvider, "name" | "urlTemplate">,
  ) => void;
  removeCustomSearchProvider: (id: string) => void;
  autoOpenLastNote: boolean;
  setAutoOpenLastNote: (enabled: boolean) => void;
  singleTabMode: boolean;
  setSingleTabMode: (enabled: boolean) => void;
  showRecentInSearch: boolean;
  setShowRecentInSearch: (enabled: boolean) => void;
  notebookDropdownHoverExpand: boolean;
  setNotebookDropdownHoverExpand: (enabled: boolean) => void;
  customActions?: CustomAction[];
  addCustomAction?: (action: Omit<CustomAction, "id">) => void;
  updateCustomAction?: (
    id: string,
    updates: Partial<Omit<CustomAction, "id">>,
  ) => void;
  removeCustomAction?: (id: string) => void;
}

const SETTINGS_OPTION_ROW_CLASS = SETTINGS_ROW_CLASS;

export function SettingsGeneral({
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
  notebookDropdownHoverExpand,
  setNotebookDropdownHoverExpand,
  customActions = [],
  addCustomAction = () => {},
  updateCustomAction = () => {},
  removeCustomAction = () => {},
}: SettingsGeneralProps) {
  return (
    <div className="space-y-5">
      <h3 className="text-[20px] font-semibold leading-[1.25] tracking-[-0.01em] text-foreground">
        通用
      </h3>

      <SettingsSectionCard title="行为设置">
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.PanelTop className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label
                htmlFor="single-tab-mode"
                className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
              >
                极简工作区
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                只保留当前笔记；关闭后可使用多个工作区标签。
              </p>
            </div>
          </div>
          <Switch
            id="single-tab-mode"
            checked={singleTabMode}
            onCheckedChange={setSingleTabMode}
          />
        </div>
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.FileClock className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label
                htmlFor="auto-open-last-note"
                className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
              >
                自动打开上次笔记
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                打开应用就直接跳到你上次编辑的那篇笔记，省去再点一次的麻烦。
              </p>
            </div>
          </div>
          <Switch
            id="auto-open-last-note"
            checked={autoOpenLastNote}
            onCheckedChange={setAutoOpenLastNote}
          />
        </div>
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.MousePointer2 className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label
                htmlFor="notebook-hover-expand"
                className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
              >
                悬停展开笔记本切换
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                鼠标停在笔记本名称上就自动弹出切换菜单，不用点击。
              </p>
            </div>
          </div>
          <Switch
            id="notebook-hover-expand"
            checked={notebookDropdownHoverExpand}
            onCheckedChange={setNotebookDropdownHoverExpand}
          />
        </div>
      </SettingsSectionCard>

      <SettingsSectionCard title="搜索设置">
        <div
          className={`flex items-center justify-between gap-6 px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <SettingsIconWell>
              <LucideIcons.History className="h-4 w-4" strokeWidth={1.75} />
            </SettingsIconWell>
            <div className="min-w-0">
              <Label
                htmlFor="show-recent-in-search"
                className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
              >
                搜索框显示最近访问
              </Label>
              <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
                关闭后搜索框里不再出现「最近访问」分组，只显示搜索结果。
              </p>
            </div>
          </div>
          <Switch
            id="show-recent-in-search"
            checked={showRecentInSearch}
            onCheckedChange={setShowRecentInSearch}
          />
        </div>
      </SettingsSectionCard>

      <SettingsSectionCard
        title={
          <span className="flex items-center gap-2">
            <LucideIcons.Search
              className="h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={1.75}
            />
            搜索引擎
          </span>
        }
        description="配置右键菜单中显示的搜索引擎，支持拖拽排序。"
      >
        <SearchProviderSortableGrid
          providers={searchProviders}
          toggleSearchProvider={toggleSearchProvider}
          reorderSearchProviders={reorderSearchProviders}
          addCustomSearchProvider={addCustomSearchProvider}
          updateCustomSearchProvider={updateCustomSearchProvider}
          removeCustomSearchProvider={removeCustomSearchProvider}
        />
      </SettingsSectionCard>

      <SettingsSectionCard
          title={
            <span className="flex items-center gap-2">
              <LucideIcons.Zap
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={1.75}
              />
              快捷动作
            </span>
          }
          description="右键菜单里直接跳转到其他插件，名称和指令都填完才能生效。"
          actions={
            <Button
              size="sm"
              variant="secondary"
              className="rounded-[10px]"
              onClick={() => {
                addCustomAction({
                  name: "",
                  command: "",
                  isEnabled: true,
                });
              }}
            >
              <LucideIcons.Plus className="mr-1 h-4 w-4" />
              添加
            </Button>
          }
        >
          {customActions.length > 0 ? (
            <div className="space-y-2">
              {customActions.map((action) => (
                <div
                  key={action.id}
                  className={`flex items-center gap-2 px-2 py-2 ${SETTINGS_OPTION_ROW_CLASS}`}
                >
                  <Input
                    placeholder="名称"
                    value={action.name}
                    onChange={(e) =>
                      updateCustomAction(action.id, { name: e.target.value })
                    }
                    onBlur={(e) =>
                      updateCustomAction(action.id, {
                        name: e.target.value.trim(),
                      })
                    }
                    className="h-8 text-sm"
                  />
                  <Input
                    placeholder="指令"
                    value={action.command}
                    onChange={(e) =>
                      updateCustomAction(action.id, {
                        command: e.target.value,
                      })
                    }
                    onBlur={(e) =>
                      updateCustomAction(action.id, {
                        command: e.target.value.trim(),
                      })
                    }
                    className="h-8 text-sm"
                  />
                  <Input
                    placeholder="插件名（可选）"
                    value={action.pluginName || ""}
                    onChange={(e) =>
                      updateCustomAction(action.id, {
                        pluginName: e.target.value || undefined,
                      })
                    }
                    onBlur={(e) =>
                      updateCustomAction(action.id, {
                        pluginName: e.target.value.trim() || undefined,
                      })
                    }
                    className="h-8 text-sm"
                  />
                  <Switch
                    checked={action.isEnabled}
                    onCheckedChange={(checked) =>
                      updateCustomAction(action.id, { isEnabled: checked })
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-[10px]"
                    onClick={() => removeCustomAction(action.id)}
                  >
                    <LucideIcons.Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              暂无快捷动作，点击右上角添加。
            </p>
          )}
        </SettingsSectionCard>
    </div>
  );
}
