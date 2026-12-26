import { copy } from '../content'

interface DescFieldProps {
  value: string
  onChange: (value: string) => void
  onSave: () => void
}

export default function DescField({ value, onChange, onSave }: DescFieldProps) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-ink">{copy.modal.descriptionLabel}</span>
      <textarea
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onSave}
        placeholder={copy.modal.descriptionPlaceholder}
        className="mt-2 w-full resize-y rounded-lg border border-line bg-surface px-3 py-2.5 text-[13px] leading-5 text-ink outline-none transition-colors placeholder:text-muted focus:border-cobalt"
      />
    </label>
  )
}
