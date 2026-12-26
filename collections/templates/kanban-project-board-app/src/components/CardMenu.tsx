import { Check, ChevronDown, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { columns, copy, type ColumnId } from '../content'

interface CardMenuProps {
  currentColumnId: ColumnId
  onOpen: () => void
  onMove: (direction: -1 | 1) => void
  onMoveTo: (columnId: ColumnId) => void
  onDelete: () => void
  canMoveLeft: boolean
  canMoveRight: boolean
}

interface MenuEntry {
  key: string
  label: string
  action: () => void
  disabled: boolean
  color?: string
  danger?: boolean
  current?: boolean
  direction?: -1 | 1
  sectionLabel?: string
}

export default function CardMenu({
  currentColumnId,
  onOpen,
  onMove,
  onMoveTo,
  onDelete,
  canMoveLeft,
  canMoveRight,
}: CardMenuProps) {
  const [open, setOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([])

  const entries: MenuEntry[] = [
    { key: 'open', label: copy.card.open, action: onOpen, disabled: false },
    {
      key: 'left',
      label: copy.card.moveLeft,
      action: () => onMove(-1),
      disabled: !canMoveLeft,
      direction: -1,
      sectionLabel: copy.card.moveTo,
    },
    { key: 'right', label: copy.card.moveRight, action: () => onMove(1), disabled: !canMoveRight, direction: 1 },
    ...columns.map((column) => ({
      key: column.id,
      label: column.name,
      action: () => onMoveTo(column.id),
      disabled: column.id === currentColumnId,
      color: column.color,
      current: column.id === currentColumnId,
    })),
    { key: 'delete', label: copy.card.delete, action: onDelete, disabled: false, danger: true },
  ]

  const closeMenu = useCallback((restoreFocus = true) => {
    setOpen(false)
    setMenuPos(null)
    if (restoreFocus) triggerRef.current?.focus()
  }, [])

  const updatePosition = useCallback(() => {
    const anchor = triggerRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const menu = menuRef.current
    const width = menu?.offsetWidth ?? 224
    const height = menu?.offsetHeight ?? 360
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.right - width))
    let top = rect.bottom + 6
    if (top + height > window.innerHeight - 8) top = Math.max(8, rect.top - height - 6)
    top = Math.max(8, Math.min(top, window.innerHeight - height - 8))
    setMenuPos({ top, left })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node) && !menuRef.current?.contains(event.target as Node)) {
        closeMenu(false)
      }
    }
    window.addEventListener('pointerdown', closeOutside)
    return () => window.removeEventListener('pointerdown', closeOutside)
  }, [open, closeMenu])

  const focusItem = (index: number) => {
    const enabled = itemsRef.current.filter((item): item is HTMLButtonElement => Boolean(item && !item.disabled))
    if (!enabled.length) return
    const wrapped = (index + enabled.length) % enabled.length
    enabled[wrapped]?.focus()
  }

  const openMenu = (last = false) => {
    setOpen(true)
    window.requestAnimationFrame(() => {
      const enabled = itemsRef.current.filter((item): item is HTMLButtonElement => Boolean(item && !item.disabled))
      if (!enabled.length) return
      enabled[last ? enabled.length - 1 : 0]?.focus()
    })
  }

  const run = (action: () => void) => {
    closeMenu(false)
    action()
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={copy.card.menu}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            openMenu(event.key === 'ArrowUp')
          }
        }}
        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
          open ? 'bg-cobalt-mist text-cobalt' : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
      >
        <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={copy.card.menu}
            style={
              menuPos
                ? { position: 'fixed', top: menuPos.top, left: menuPos.left }
                : { position: 'fixed', top: 8, left: 8, visibility: 'hidden' }
            }
            className="modal-scroll max-h-[calc(100vh-2rem)] w-56 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-lg"
            onKeyDown={(event) => {
              const enabled = itemsRef.current.filter(
                (item): item is HTMLButtonElement => Boolean(item && !item.disabled),
              )
              const current = enabled.indexOf(document.activeElement as HTMLButtonElement)
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                focusItem(current + (event.key === 'ArrowDown' ? 1 : -1))
              } else if (event.key === 'Home') {
                event.preventDefault()
                focusItem(0)
              } else if (event.key === 'End') {
                event.preventDefault()
                focusItem(enabled.length - 1)
              } else if (event.key === 'Escape') {
                event.preventDefault()
                event.stopPropagation()
                closeMenu()
              } else if (event.key === 'Tab') {
                event.preventDefault()
                closeMenu()
              }
            }}
          >
            {entries.map((entry, index) => (
              <div key={entry.key} role="none">
                {entry.sectionLabel && (
                  <div className="mt-1.5 flex items-center gap-2 border-t border-line px-2 pb-1 pt-2 text-[10px] font-mono font-bold uppercase tracking-wider text-muted">
                    <span>{entry.sectionLabel}</span>
                    <span className="flex-1 border-t border-dashed border-line" aria-hidden="true" />
                  </div>
                )}
                {entry.key === 'delete' && <div className="my-1 border-t border-line" role="separator" />}
                <button
                  ref={(node) => {
                    itemsRef.current[index] = node
                  }}
                  type="button"
                  role="menuitem"
                  disabled={entry.disabled}
                  onClick={() => run(entry.action)}
                  className={`flex min-h-8 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-semibold transition-colors disabled:cursor-default disabled:opacity-45 ${
                    entry.danger
                      ? 'text-coral-deep hover:bg-coral/10'
                      : entry.current
                        ? 'bg-subtle text-muted'
                        : 'text-ink hover:bg-canvas'
                  }`}
                >
                  {entry.direction === -1 && <ChevronLeft size={14} strokeWidth={2} aria-hidden="true" />}
                  {entry.color && (
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{entry.label}</span>
                  {entry.direction === 1 && <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />}
                  {entry.current && <Check size={13} strokeWidth={2.25} aria-hidden="true" className="text-teal-deep" />}
                  {entry.danger && <Trash2 size={13} strokeWidth={2} aria-hidden="true" />}
                </button>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
