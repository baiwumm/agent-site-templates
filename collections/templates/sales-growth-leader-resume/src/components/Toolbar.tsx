import { FileText } from 'lucide-react'
import { content, type Mode, type TrackId } from '../content'
import ModeSwitch from './ModeSwitch'
import QuickActions from './QuickActions'
import TrackFilter from './TrackFilter'

interface ToolbarProps {
  mode: Mode
  onModeChange: (mode: Mode) => void
  track: 'all' | TrackId
  onTrackChange: (track: 'all' | TrackId) => void
}

/** The 56px sticky control bar. It stays on screen in both modes and is never printed. */
export default function Toolbar({ mode, onModeChange, track, onTrackChange }: ToolbarProps) {
  return (
    <header className="z-20 border-b border-rule bg-sheet/92 backdrop-blur-sm lg:sticky lg:top-0 print:hidden">
      <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-2 min-[1440px]:h-14 min-[1440px]:flex-nowrap min-[1440px]:py-0">
        <ModeSwitch value={mode} onChange={onModeChange} />
        <QuickActions />
        <TrackFilter value={track} onChange={onTrackChange} />
        <p className="hidden items-center gap-1.5 text-xs text-body ats:flex">
          <FileText className="size-3.5 text-revenue" aria-hidden="true" />
          {content.toolbar.atsHint}
        </p>
      </div>
    </header>
  )
}
