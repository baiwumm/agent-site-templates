import { useEffect, useState } from 'react'
import { header } from '../content'
import { ThemeToggle } from './ThemeToggle'

/** Single row above the intro: wordmark left, theme toggle right, no nav. */
export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 h-14 transition-[background-color,border-color] duration-220 ease-out-soft ${
        scrolled
          ? 'border-b border-rule bg-page/80 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full w-full max-w-160 items-center justify-between px-5 md:px-8">
        <a
          href={header.href}
          className="link-draw font-mono text-[14px] font-semibold text-ink"
        >
          {header.wordmark}
        </a>
        <ThemeToggle />
      </div>
    </header>
  )
}
