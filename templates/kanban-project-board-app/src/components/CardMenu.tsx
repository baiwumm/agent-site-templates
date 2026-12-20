import { ChevronDown } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { copy } from '../content'

interface CardMenuProps {
  onOpen: () => void
  onMove: (direction: -1 | 1) => void
  onDelete: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

export default function CardMenu({ onOpen, onMove, onDelete, canMoveLeft, canMoveRight }: CardMenuProps) {
  const [open, setOpen] = useState(false)
  const [menuRect, setMenuRect] = useState<{ right: number; top: number } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([])

  const closeMenu = (restoreFocus = true) => {
    setOpen(false)
    setMenuRect(null)
    if (restoreFocus) triggerRef.current?.focus()
  }

  const run = (action: () => void) => {
    closeMenu(false)
    action()
  }

  // The menu renders through a portal so the dropdown can overflow the card and
  // still paint above sibling cards; its position follows the trigger.
  useLayoutEffect(() => {
    if (!open) return
    const anchor = triggerRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    setMenuRect({ right: window.innerWidth - rect.right, top: rect.bottom + 6 })
    const reposition = () => {
      const next = triggerRef.current?.getBoundingClientRect()
      if (!next) {
        closeMenu(false)
        return
      }
      setMenuRect({ right: window.innerWidth - next.right, top: next.bottom + 6 })
    }
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node) && !menuRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setMenuRect(null)
      }
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => window.removeEventListener('pointerdown', closeOutside)
  }, [open])

  const focusItem = (index: number) => {
    const enabled = itemsRef.current.filter((item): item is HTMLButtonElement => Boolean(item && !item.disabled))
    if (!enabled.length) return
    const wrapped = (index + enabled.length) % enabled.length
    enabled[wrapped]?.focus()
  }

  const openMenu = () => {
    setOpen(true)
    window.requestAnimationFrame(() => focusItem(0))
  }

  const openItem = () => {
    if (open) closeMenu()
    else openMenu()
  }

  return (
    <div
      ref={rootRef}
      className="absolute right-2 top-2 z-20"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          closeMenu()
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={copy.card.menu}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => openItem()}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            openMenu()
          }
        }}
        className="flex h-7 w-7 items-center justify-center rounded-full text-softink transition-colors hover:bg-board hover:text-ink"
      >
        <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
      </button>
      {open &&
        menuRect &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ position: 'fixed', right: menuRect.right, top: menuRect.top }}
            className="w-36 rounded-[10px] border border-line bg-card p-1.5 shadow-[0_12px_32px_rgba(34,32,27,0.14)]"
            onKeyDown={(event) => {
              const enabled = itemsRef.current.filter((item): item is HTMLButtonElement => Boolean(item && !item.disabled))
              const current = enabled.indexOf(document.activeElement as HTMLButtonElement)
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                focusItem(current + (event.key === 'ArrowDown' ? 1 : -1))
              }
              if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                closeMenu()
              }
            }}
          >
            {[
              { label: copy.card.open, action: onOpen, disabled: false },
              { label: copy.card.moveLeft, action: () => onMove(-1), disabled: !canMoveLeft },
              { label: copy.card.moveRight, action: () => onMove(1), disabled: !canMoveRight },
              { label: copy.card.delete, action: onDelete, disabled: false },
            ].map((item, index) => (
              <button
                key={item.label}
                ref={(node) => {
                  itemsRef.current[index] = node
                }}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => run(item.action)}
                className={`flex h-8 w-full items-center rounded-md px-2.5 text-left text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                  index === 3 ? 'text-clay hover:bg-clay/10' : 'text-ink hover:bg-board'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
