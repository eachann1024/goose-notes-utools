export const isUTools = (): boolean =>
  typeof window !== "undefined" && typeof (window as any).utools !== "undefined";

export const isBrowser = (): boolean => !isUTools();

export type RuntimeKind = "utools" | "browser";

export const getRuntime = (): RuntimeKind => {
  if (isUTools()) return "utools";
  return "browser";
};

export const getUToolsApi = (): any =>
  isUTools() ? (window as any).utools : null;
