/**
 * 侧边 AI 模型选择器 — 默认跟随设置里配置的模型，
 * 切换后写入 workspaceSelectedModelId 作为工作区级覆盖，
 * 重新选回默认模型时清除覆盖。
 */
import { useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useSettings } from "@/stores/useSettings";
import { cn } from "@/lib/utils";
import {
  AI_MENU_ITEM_CLASS,
  AI_MENU_ITEM_SELECTED_CLASS,
  AI_POPOVER_SURFACE_CLASS,
} from "./clayStyles";

interface ModelSelectorPopoverProps {
  disabled?: boolean;
}

export function ModelSelectorPopover({ disabled }: ModelSelectorPopoverProps) {
  const [open, setOpen] = useState(false);
  const customModelOptions = useSettings(
    (state) => state.ai.customModelOptions,
  );
  const selectedModelId = useSettings((state) => state.ai.selectedModelId);
  const workspaceSelectedModelId = useSettings(
    (state) => state.ai.workspaceSelectedModelId,
  );
  const setAIWorkspaceSelectedModelId = useSettings(
    (state) => state.setAIWorkspaceSelectedModelId,
  );

  // 默认选中设置配置的模型；工作区覆盖失效（模型已不在列表中）时回退默认。
  const effectiveModelId = useMemo(() => {
    if (
      workspaceSelectedModelId &&
      customModelOptions.some(
        (option) => option.id === workspaceSelectedModelId,
      )
    ) {
      return workspaceSelectedModelId;
    }
    return selectedModelId ?? customModelOptions[0]?.id ?? null;
  }, [customModelOptions, selectedModelId, workspaceSelectedModelId]);

  if (customModelOptions.length === 0 || !effectiveModelId) return null;

  const effectiveModel =
    customModelOptions.find((option) => option.id === effectiveModelId) ?? null;

  const selectModel = (modelId: string) => {
    setAIWorkspaceSelectedModelId(modelId === selectedModelId ? null : modelId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className="flex h-7 max-w-[12.5rem] shrink-0 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[12px] text-muted-foreground transition-none hover:bg-[var(--goose-surface-hover)] hover:text-foreground active:bg-[var(--goose-surface-active)] data-[state=open]:bg-[var(--goose-interactive-selected)] data-[state=open]:text-[var(--goose-interactive-selected-fg)] disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="切换模型"
          title={`当前模型：${effectiveModel?.id ?? effectiveModelId}`}
        >
          <span className="min-w-0 truncate">
            {effectiveModel?.label ?? effectiveModelId}
          </span>
          <ChevronDown className="h-3 w-3 shrink-0" strokeWidth={1.75} />
        </button>
      </PopoverTrigger>
      {/*
        触发器在胶囊输入条右侧、发送按钮左边：align="end" 让菜单贴右缘往左展，
        窄侧栏里不会把宽菜单甩出面板。
      */}
      <PopoverContent
        side="top"
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className={cn("w-56 p-1.5", AI_POPOVER_SURFACE_CLASS)}
      >
        <div className="space-y-0.5">
          {customModelOptions.map((option) => {
            const isActive = option.id === effectiveModelId;
            const isDefault = option.id === selectedModelId;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectModel(option.id)}
                className={cn(
                  AI_MENU_ITEM_CLASS,
                  isActive && AI_MENU_ITEM_SELECTED_CLASS,
                )}
                aria-current={isActive ? "true" : undefined}
                title={option.id}
              >
                <span className="min-w-0 flex-1 truncate text-[13px]">
                  {option.label}
                </span>
                {isDefault ? (
                  <span
                    className={cn(
                      "shrink-0 rounded-[5px] px-1.5 py-px text-[10px] font-medium",
                      isActive
                        ? "border border-[var(--goose-icon-well-border)] bg-[var(--goose-icon-well-bg)] text-[var(--goose-interactive-selected-fg)]"
                        : "border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)] text-muted-foreground",
                    )}
                  >
                    默认
                  </span>
                ) : null}
                {isActive ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-[var(--goose-interactive-selected-fg)]"
                    strokeWidth={2}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
