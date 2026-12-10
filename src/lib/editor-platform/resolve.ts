/**
 * 导出当前宿主（uTools）的 EditorPlatform 实例。
 */
import type { EditorPlatform } from "@/components/editor/platform/types";
import { utoolsEditorPlatform } from "./utools";

export const editorPlatform: EditorPlatform = utoolsEditorPlatform;
