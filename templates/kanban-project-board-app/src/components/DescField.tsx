import { copy } from '../content'

interface DescFieldProps {
  value: string
  onChange: (value: string) => void
  onSave: () => void
}

export default function DescField({ value, onChange, onSave }: DescFieldProps) {
  return (
    <label className="block">
      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-softink">
        {copy.modal.descriptionLabel}
      </span>
      <textarea
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onSave}
        placeholder={copy.modal.descriptionPlaceholder}
        className="mt-2 w-full resize-none rounded-[10px] border border-line bg-card px-3 py-2.5 text-[13px] leading-5 text-ink outline-none transition-colors placeholder:text-softink focus:border-spruce"
      />
    </label>
  )
}
