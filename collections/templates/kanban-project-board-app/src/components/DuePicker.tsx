import { copy, dueOptions, type Due } from '../content'

interface DuePickerProps {
  value: Due
  onSave: (value: Due) => void
  onSaved: () => void
}

export default function DuePicker({ value, onSave, onSaved }: DuePickerProps) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-ink">{copy.modal.dueLabel}</span>
      <select
        value={value ?? ''}
        onChange={(event) => {
          onSave((event.target.value || null) as Due)
          onSaved()
        }}
        className="mt-2 h-10 w-full rounded-lg border border-line bg-surface px-3 text-[13px] font-medium text-ink outline-none transition-colors focus:border-cobalt"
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
