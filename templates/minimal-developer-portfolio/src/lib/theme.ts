export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

/** Stored choice wins; first visit follows the system preference. */
export function getTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* private mode: fall through to the media query */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Toggles the `dark` class and keeps the meta theme-color in sync. */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  const meta = document.getElementById('theme-meta')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#121212' : '#FBFAF7')
}

export function persistTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* nothing to persist in private mode; the choice lives for this page view */
  }
}
