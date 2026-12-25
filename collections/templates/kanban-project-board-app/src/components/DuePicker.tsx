import { copy, dueOptions, type Due } from '../content'

interface DuePickerProps {
  value: Due
  onSave: (value: Due) => void
  onSaved: () => void
}

export default function DuePicker({ value, onSave, onSaved }: DuePickerProps) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-softink">{copy.modal.dueLabel}</span>
      <select
        value={value ?? ''}
        onChange={(event) => {
          onSave((event.target.value || null) as Due)
          onSaved()
        }}
        className="mt-2 h-9.5 w-full rounded-[10px] border border-line bg-card px-3 text-[13px] text-ink outline-none focus:border-spruce"
      >
        <option value="">{copy.modal.noDue}</option>
        {dueOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
