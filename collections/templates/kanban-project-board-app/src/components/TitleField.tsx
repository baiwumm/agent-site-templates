import { copy } from '../content'

interface TitleFieldProps {
  value: string
  originalValue: string
  onChange: (value: string) => void
  onSave: () => void
}

export default function TitleField({ value, originalValue, onChange, onSave }: TitleFieldProps) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-ink">{copy.modal.titleLabel}</span>
      <input
        data-autofocus
        value={value}
        aria-label={copy.modal.titleLabel}
        onChange={(event) => onChange(event.target.value)}
        onBlur={() => {
          if (!value.trim()) {
            onChange(originalValue)
            return
          }
          onSave()
        }}
        className="mt-2 w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-base font-bold leading-6 text-ink outline-none transition-colors focus:border-cobalt"
      />
    </label>
  )
}
