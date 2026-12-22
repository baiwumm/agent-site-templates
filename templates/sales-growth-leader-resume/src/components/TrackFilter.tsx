import { content, type TrackId } from '../content'
import { cn } from './ui'

interface TrackFilterProps {
  value: 'all' | TrackId
  onChange: (track: 'all' | TrackId) => void
}

/** GTM track pills. They scroll inside their own row on phones instead of widening the page. */
export default function TrackFilter({ value, onChange }: TrackFilterProps) {
  const { filterLabel, tracks } = content.toolbar

  return (
    <div className="min-w-0 basis-full min-[1440px]:basis-auto ats:hidden print:hidden">
      <div
        role="group"
        aria-label={filterLabel}
        className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0 lg:pb-0"
      >
        {tracks.map((track) => {
          const active = track.id === value
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(track.id)}
              className={cn(
                'filter-pill',
                active
                  ? 'border-revenue bg-revenue text-sheet'
                  : 'border-rule bg-sheet text-body hover:border-ink/30 hover:text-ink',
              )}
            >
              {track.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
