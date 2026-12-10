import { useMemo, useState, type ComponentType } from "react";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuFooterSection,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  formatLocalFolderOpenAppName,
  isCustomOpenAppValue,
  type LocalFolderOpenAppCandidate,
} from "@/lib/local-folder-open-apps";
import { cn } from "@/lib/utils";
import * as LucideIcons from "lucide-react";
import { SettingsIconWell } from "../settings/SettingsSectionCard";
import { SETTINGS_OPTION_ROW_CLASS } from "./definitions";

export interface OpenAppFieldProps {
  id: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  value: string;
  onChange: (value: string) => void;
  defaultLabel: string;
  options: LocalFolderOpenAppCandidate[];
  detecting?: boolean;
  detectionError?: string | null;
  onRedetect?: () => void;
  onSelectOtherApp?: () => void;
}

export const SYSTEM_VALUE = "__system__";

export function OpenAppField({
  id,
  title,
  description,
  icon: Icon,
  value,
  onChange,
  defaultLabel,
  options,
  detecting = false,
  detectionError = null,
  onRedetect,
  onSelectOtherApp,
}: OpenAppFieldProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const trimmedValue = value.trim();

  const displayOptions = useMemo(() => {
    if (
      !trimmedValue ||
      options.some(
        (option) =>
          option.id === trimmedValue || option.appName === trimmedValue,
      )
    ) {
      return options;
    }
    if (!isCustomOpenAppValue(trimmedValue)) {
      return options;
    }
    const label = formatLocalFolderOpenAppName(trimmedValue, trimmedValue);
    return [
      {
        id: trimmedValue,
        label,
        appName: label,
        kind: options[0]?.kind ?? "editor",
        isCustom: true,
      },
      ...options,
    ];
  }, [options, trimmedValue]);

  const matchedOption = useMemo(
    () =>
      displayOptions.find(
        (option) =>
          option.id === trimmedValue || option.appName === trimmedValue,
      ),
    [displayOptions, trimmedValue],
  );

  const selectedValue = matchedOption ? matchedOption.id : SYSTEM_VALUE;
  const selectedLabel = matchedOption ? matchedOption.label : defaultLabel;

  const handleSelect = (nextValue: string) => {
    if (nextValue === SYSTEM_VALUE) {
      onChange("");
      return;
    }
    onChange(nextValue);
  };

  return (
    <div className={`px-4 py-3.5 ${SETTINGS_OPTION_ROW_CLASS}`}>
      <div className="flex items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-3">
          <SettingsIconWell active={menuOpen}>
            <Icon className="h-4 w-4" strokeWidth={1.75} />
          </SettingsIconWell>
          <div className="min-w-0">
            <Label
              htmlFor={id}
              className="block cursor-pointer text-[14px] font-medium leading-[1.35] text-foreground"
            >
              {title}
            </Label>
            <p className="mt-0.5 text-[12px] leading-[1.4] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button
              id={id}
              type="button"
              className={cn(
                "flex h-9 w-[200px] shrink-0 items-center justify-between gap-2 rounded-[10px] border bg-[var(--goose-icon-well-bg)] px-3 text-left text-[13px] text-foreground shadow-[var(--goose-icon-well-shadow)] transition-none",
                menuOpen
                  ? "border-[var(--goose-accent-focus)] font-medium shadow-[0_0_0_1px_var(--goose-accent-focus),0_2px_6px_rgba(15,23,42,0.08)] dark:shadow-[0_0_0_1px_var(--goose-accent-focus),0_2px_6px_rgba(0,0,0,0.28)]"
                  : "border-[var(--goose-icon-well-border)] hover:border-[var(--goose-context-row-ring)] hover:bg-[var(--goose-surface-hover)]",
              )}
            >
              <span className="truncate">{selectedLabel}</span>
              {detecting ? (
                <LucideIcons.Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-primary" />
              ) : (
                <LucideIcons.ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-150",
                    menuOpen
                      ? "rotate-180 text-[var(--goose-accent-focus)]"
                      : "text-muted-foreground",
                  )}
                />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[236px]">
            <DropdownMenuRadioGroup
              value={selectedValue}
              onValueChange={handleSelect}
            >
              <DropdownMenuRadioItem value={SYSTEM_VALUE}>
                <span className="truncate">{defaultLabel}</span>
              </DropdownMenuRadioItem>
              {displayOptions.map((option) => (
                <DropdownMenuRadioItem key={option.id} value={option.id}>
                  <span className="truncate">{option.label}</span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            {detecting && (
              <DropdownMenuItem disabled>
                <LucideIcons.Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span className="truncate">正在检测已安装应用…</span>
              </DropdownMenuItem>
            )}
            {detectionError && (
              <DropdownMenuItem
                disabled
                className="text-[var(--goose-color-danger)] data-[disabled]:opacity-100"
              >
                <LucideIcons.AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{detectionError}</span>
              </DropdownMenuItem>
            )}
            {(onSelectOtherApp || onRedetect) && (
              <DropdownMenuFooterSection>
                {onRedetect && (
                  <DropdownMenuItem
                    disabled={detecting}
                    className="rounded-[9px] py-1.5 text-muted-foreground hover:text-foreground [&_svg]:size-3.5"
                    onSelect={() => onRedetect()}
                  >
                    <LucideIcons.RefreshCw
                      className={
                        detecting
                          ? "h-3.5 w-3.5 animate-spin"
                          : "h-3.5 w-3.5"
                      }
                    />
                    <span>{detecting ? "正在检测…" : "重新检测"}</span>
                  </DropdownMenuItem>
                )}
                {onSelectOtherApp && (
                  <DropdownMenuItem
                    className="rounded-[9px] py-1.5 text-muted-foreground hover:text-foreground [&_svg]:size-3.5"
                    onSelect={() => {
                      window.setTimeout(() => onSelectOtherApp(), 0);
                    }}
                  >
                    <LucideIcons.FolderSearch className="h-3.5 w-3.5" />
                    <span>选择其他应用…</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuFooterSection>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
