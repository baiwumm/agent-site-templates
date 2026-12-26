import { Check } from 'lucide-react'
import { copy, labels } from '../content'
import { accentTextColor } from '../lib/color'

interface LabelPickerProps {
  value: string[]
  onSave: (value: string[]) => void
  onSaved: () => void
}

export default function LabelPicker({ value, onSave, onSaved }: LabelPickerProps) {
  return (
    <div>
      <div className="text-xs font-semibold text-ink">{copy.modal.labelsLabel}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {labels.map((label) => {
          const selected = value.includes(label.id)
          return (
            <button
              key={label.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                onSave(selected ? value.filter((id) => id !== label.id) : [...value, label.id])
                onSaved()
              }}
              style={
                selected
                  ? {
                      backgroundColor: `${label.color}14`,
                      borderColor: label.color,
                      color: accentTextColor(label.color),
                    }
                  : undefined
              }
              className={`flex h-8.5 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                selected
                  ? 'ring-2 ring-offset-1'
                  : 'border-line bg-surface text-muted hover:bg-subtle hover:text-ink'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
              {label.name}
              {selected && <Check size={12} strokeWidth={2.5} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
