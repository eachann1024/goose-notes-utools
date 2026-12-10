import { useLayoutEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { EditorSettings } from "@/components/editor/platform/hostContext";

export function resolveEffectiveTheme(
  theme: EditorSettings["theme"],
): "light" | "dark" {
  if (theme === "dark") return "dark";
  if (theme === "system") {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    return "light";
  }
  return "light";
}

export function useEditorTheme({
  theme,
  setEffectiveTheme,
}: {
  theme: EditorSettings["theme"];
  setEffectiveTheme: Dispatch<SetStateAction<"light" | "dark">>;
}) {
  useLayoutEffect(() => {
    const resolve = () => {
      setEffectiveTheme(resolveEffectiveTheme(theme));
    };
    resolve();
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => resolve();
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme, setEffectiveTheme]);
}
