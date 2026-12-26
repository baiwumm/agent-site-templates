import type { CodeLine as CodeLineData } from '../content'

export function CodeLine({ line }: { line: CodeLineData }) {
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
