import {
    DEFAULT_CLOSE_TAB_SHORTCUT,
    DEFAULT_SEARCH_PANEL_CLOSE_SHORTCUT,
} from '../types'
import { NON_CUSTOMIZABLE_APP_SHORTCUT_IDS } from '@/lib/fixed-app-shortcuts'

export const DEFAULT_APP_SHORTCUTS: Record<string, string> = {
    toggleSidebar: 'Alt+B',
    toggleAIPanel: 'Mod+J',
    openSearch: 'Mod+K',
    toggleTheme: 'Mod+Shift+L',
    navBack: 'Mod+[',
    navForward: 'Mod+]',
    newTab: 'Mod+T',
    splitRight: 'Mod+D',
    splitDown: 'Mod+Shift+D',
    splitFocusLeft: 'Mod+Alt+ArrowLeft',
    splitFocusRight: 'Mod+Alt+ArrowRight',
    splitFocusUp: 'Mod+Alt+ArrowUp',
    splitFocusDown: 'Mod+Alt+ArrowDown',
    splitFocusPrevious: '',
    splitFocusNext: '',
    splitZoom: 'Mod+Shift+Enter',
    closeSplitPane: '',
}

export interface ShortcutsSliceState {
    closeTabShortcut: string
    searchPanelCloseShortcut: string
    appShortcuts: Record<string, string>
}

export interface ShortcutsSliceActions {
    setCloseTabShortcut: (shortcut: string) => void
    setSearchPanelCloseShortcut: (shortcut: string) => void
    setAppShortcut: (id: string, shortcut: string) => void
    resetAppShortcuts: () => void
}

export type ShortcutsSlice = ShortcutsSliceState & ShortcutsSliceActions

export const SHORTCUTS_INITIAL_STATE: ShortcutsSliceState = {
    closeTabShortcut: DEFAULT_CLOSE_TAB_SHORTCUT,
    searchPanelCloseShortcut: DEFAULT_SEARCH_PANEL_CLOSE_SHORTCUT,
    appShortcuts: { ...DEFAULT_APP_SHORTCUTS },
}

type SetFn = (updater: Partial<ShortcutsSlice> | ((state: ShortcutsSlice) => Partial<ShortcutsSlice>)) => void

export function createShortcutsSlice(set: SetFn): ShortcutsSlice {
    return {
        ...SHORTCUTS_INITIAL_STATE,
        setCloseTabShortcut: (shortcut) => set({ closeTabShortcut: shortcut }),
        setSearchPanelCloseShortcut: (shortcut) => set({ searchPanelCloseShortcut: shortcut }),
        setAppShortcut: (id, shortcut) => {
            if (NON_CUSTOMIZABLE_APP_SHORTCUT_IDS.has(id)) return
            set((state) => ({
                appShortcuts: { ...state.appShortcuts, [id]: shortcut },
            }))
        },
        resetAppShortcuts: () => set({ appShortcuts: { ...DEFAULT_APP_SHORTCUTS } }),
    }
}
