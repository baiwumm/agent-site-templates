import { Moon, Sun } from 'lucide-react'
import { toggleTheme, useTheme } from '../store/theme'

/** 44px toggle button; persists through the theme store and works without storage. */
export function ThemeToggle() {
  const theme = useTheme()
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-line bg-surface text-ink transition-colors duration-200 hover:border-accent hover:text-accent"
    >
      <Sun
        strokeWidth={1.75}
        aria-hidden="true"
        className={`absolute size-4 transition-[opacity,transform] duration-300 ease-out-soft ${
          theme === 'light' ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0'
        }`}
      />
      <Moon
        strokeWidth={1.75}
        aria-hidden="true"
        className={`absolute size-4 transition-[opacity,transform] duration-300 ease-out-soft ${
          theme === 'dark' ? 'rotate-0 opacity-100' : '-rotate-180 opacity-0'
        }`}
      />
    </button>
  )
}
