import type { Page } from "@/types";
import {
  DEFAULT_FONT_NAMES,
  ensureEditorFontAvailable,
  toCssFontFamily,
} from "@/lib/fontLoader";

interface FontSelectorProps {
  value: Page["fontFamily"];
  onChange: (value: Page["fontFamily"]) => void;
  compact?: boolean;
}

const defaultFonts = [
  {
    value: "default" as const,
    label: "默认",
    defaultFont: DEFAULT_FONT_NAMES.default,
  },
  {
    value: "serif" as const,
    label: "衬线体",
    defaultFont: DEFAULT_FONT_NAMES.serif,
  },
  {
    value: "mono" as const,
    label: "等宽体",
    defaultFont: DEFAULT_FONT_NAMES.mono,
  },
];

export function FontSelector({
  value,
  onChange,
  compact = false,
}: FontSelectorProps) {
  const customFonts = useSettings((s) => s.customFonts);

  const selectFont = (fontFamily: Page["fontFamily"]) => {
    if (fontFamily === value) return;
    onChange(fontFamily);
    void ensureEditorFontAvailable(fontFamily, customFonts);
  };

  return (
    <div
      className={cn(
        "flex gap-1.5 rounded-[12px] border border-[var(--goose-clay-card-border)] bg-[var(--goose-clay-card-bg)]",
        compact ? "p-1" : "p-1.5",
      )}
    >
      {defaultFonts.map((font) => {
        const customFont = customFonts[font.value];
        const label = customFont.label || font.label;
        const fontName = customFont.font || font.defaultFont;
        const selected = value === font.value;

        return (
          <button
            key={font.value}
            type="button"
            aria-pressed={selected}
            onPointerDown={(event) => {
              event.preventDefault();
              event.stopPropagation();
              selectFont(font.value);
            }}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              selectFont(font.value);
            }}
            className={cn(
              "flex-1 cursor-pointer rounded-[9px] shadow-none outline-none transition-none",
              compact ? "px-2 py-1.5" : "px-3 py-2",
              "flex flex-col items-center justify-center border",
              selected
                ? "border-transparent bg-[var(--goose-interactive-selected)] font-medium text-[var(--goose-interactive-selected-fg)]"
                : "border-transparent text-muted-foreground hover:bg-[var(--goose-surface-hover)] hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "leading-none",
                compact ? "mb-0.5 text-xl" : "mb-1 text-2xl",
              )}
              style={{ fontFamily: toCssFontFamily(fontName) }}
            >
              Ag
            </span>
            <span
              className="text-xs"
              style={{ fontFamily: toCssFontFamily(fontName) }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
