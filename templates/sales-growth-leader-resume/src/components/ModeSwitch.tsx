import { content, type Mode } from '../content'

/** Segmented control built on real radio inputs, so arrow keys and one tab stop come free. */
export default function ModeSwitch({ value, onChange }: { value: Mode; onChange: (mode: Mode) => void }) {
  const { modeLabel, modes } = content.toolbar

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{modeLabel}</legend>
      <div className="flex rounded-md border border-rule bg-stone p-0.5">
        {modes.map((mode) => (
          <label key={mode.id} className="cursor-pointer">
            <input
              type="radio"
              name="view-mode"
              value={mode.id}
              checked={value === mode.id}
              onChange={() => onChange(mode.id)}
              className="peer sr-only"
            />
            <span className="block rounded-sm px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-body transition-colors duration-200 hover:text-ink peer-checked:bg-ink peer-checked:text-sheet peer-checked:hover:text-sheet peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-revenue">
              {mode.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
