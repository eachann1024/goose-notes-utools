import { useSettings } from "@/stores/useSettings";

/**
 * UI / store 实际生效的单标签门控。
 */
export function effectiveSingleTabMode(
  singleTabMode: boolean = useSettings.getState().singleTabMode,
): boolean {
  return Boolean(singleTabMode);
}

export function useEffectiveSingleTabMode(): boolean {
  const singleTabMode = useSettings((state) => state.singleTabMode);
  return effectiveSingleTabMode(singleTabMode);
}
