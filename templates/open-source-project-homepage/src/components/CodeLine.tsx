import type { CodeLine as CodeLineData } from '../content'

type Props = {
  line: CodeLineData
  /** How many characters of this line have been typed, for output lines. */
  typed?: number
}

export function CodeLine({ line, typed }: Props) {
  if (line.output) {
    const text = line.tokens.map((token) => token.text).join('')
    const visible = typeof typed === 'number' ? text.slice(0, typed) : text
    return (
      <span className="code-line code-line--output">
        <span className="tok-com">{visible}</span>
        {typeof typed === 'number' && typed < text.length ? (
          <span className="caret" aria-hidden="true" />
        ) : null}
      </span>
    )
  }

  return (
    <span className="code-line">
      {line.tokens.map((token, index) => (
        <span key={index} className={`tok-${token.t}`}>
          {token.text}
        </span>
      ))}
    </span>
  )
}

export function lineText(line: CodeLineData) {
  return line.tokens.map((token) => token.text).join('')
}