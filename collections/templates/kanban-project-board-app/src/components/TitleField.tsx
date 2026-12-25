import { copy } from '../content'

interface TitleFieldProps {
  value: string
  originalValue: string
  onChange: (value: string) => void
  onSave: () => void
}

export default function TitleField({ value, originalValue, onChange, onSave }: TitleFieldProps) {
  return (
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
      className="mt-2 w-full rounded-[10px] border border-transparent bg-transparent px-2 py-1.5 text-[17px] font-semibold leading-7 text-ink outline-none transition-colors hover:border-line focus:border-spruce focus:bg-card"
    />
  )
}
