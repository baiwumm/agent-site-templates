import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandGlyph, StarGlyph } from './BrandGlyph'
import { nav, site } from '../content'

export function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="site-header" id="top">
      <div className="container-page header-inner">
        <a className="brand" href="#top" aria-label={`${site.name}, back to top`}>
          <BrandGlyph />
          <span>{site.name}</span>
        </a>

        <nav className="nav" aria-label="Sections">
          {nav.map((item) => (
            <a key={item.href} className="nav-link" href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <span className="chip star-chip" title="Sample star figure">
            <StarGlyph />
            {site.stars}
          </span>
          <a className="btn btn-primary btn-sm" href="#sample">
            Get started
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="mobile-panel" id="mobile-nav">
          <div className="container-page">
            <nav aria-label="Sections, mobile">
              {nav.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  )
}