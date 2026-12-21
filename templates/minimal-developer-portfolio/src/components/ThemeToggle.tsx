import { Moon, Sun } from 'lucide-react'
import { toggleTheme, useTheme } from '../store/theme'

/**
 * The only button on the page. The two icons crossfade while rotating
 * 180deg over 300ms; colors themselves transition via CSS variables.
 */
export function ThemeToggle() {
  const theme = useTheme()
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="relative size-9 rounded-md border border-rule text-ink transition-colors duration-220 ease-out-soft hover:bg-faint"
    >
      <Sun
        strokeWidth={1.75}
        className={`absolute inset-0 m-auto size-4 transition-[opacity,transform] duration-300 ease-out-soft ${
          theme === 'light' ? 'rotate-0 opacity-100' : 'rotate-180 opacity-0'
        }`}
      />
      <Moon
        strokeWidth={1.75}
        className={`absolute inset-0 m-auto size-4 transition-[opacity,transform] duration-300 ease-out-soft ${
          theme === 'dark' ? 'rotate-0 opacity-100' : '-rotate-180 opacity-0'
        }`}
      />
    </button>
  )
}
