import { create } from 'zustand'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'booktrail-theme'

const syncDocumentTheme = (theme: Theme) => {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
  }
}

const getInitialTheme = (): Theme => {
  let theme: Theme = 'light'

  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(THEME_STORAGE_KEY)
      if (stored === 'dark' || stored === 'light') {
        theme = stored
      }
    }
  } catch {
    theme = 'light'
  }

  syncDocumentTheme(theme)
  return theme
}

const persistTheme = (theme: Theme) => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

/** Zustand store managing light/dark theme preference and document attribute synchronization. */
export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: getInitialTheme(),
  setTheme: (theme) => {
    syncDocumentTheme(theme)
    persistTheme(theme)
    set({ theme })
  },
  toggleTheme: () => {
    const nextTheme: Theme = get().theme === 'light' ? 'dark' : 'light'
    syncDocumentTheme(nextTheme)
    persistTheme(nextTheme)
    set({ theme: nextTheme })
  },
}))
