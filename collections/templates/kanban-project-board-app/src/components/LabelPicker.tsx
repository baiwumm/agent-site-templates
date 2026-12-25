import { copy, labels } from '../content'

interface LabelPickerProps {
  value: string[]
  onSave: (value: string[]) => void
  onSaved: () => void
}

export default function LabelPicker({ value, onSave, onSaved }: LabelPickerProps) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-softink">{copy.modal.labelsLabel}</div>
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
              className={`flex h-8 items-center gap-2 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                selected ? 'border-spruce bg-spruce-mist text-spruce-deep' : 'border-line text-softink hover:bg-board'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
              {label.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
