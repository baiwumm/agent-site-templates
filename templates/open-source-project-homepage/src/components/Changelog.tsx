import { useState } from 'react'
import { Reveal } from './Reveal'
import { Eyebrow } from './Eyebrow'
import { LogEntry } from './LogEntry'
import { changelog } from '../content'

export function Changelog() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="section bg-wash" id="changelog" aria-labelledby="changelog-title">
      <div className="container-narrow">
        <Reveal>
          <Eyebrow>{changelog.eyebrow}</Eyebrow>
          <h2 className="display-2 mt-3" id="changelog-title">
            {changelog.title}
          </h2>
        </Reveal>

        <div className="log-list">
          {changelog.entries.map((entry, index) => (
            <Reveal key={entry.version} delay={index * 0.05}>
              <LogEntry
                entry={entry}
                open={index === openIndex}
                onToggle={() => setOpenIndex(index === openIndex ? -1 : index)}
              />
            </Reveal>
          ))}
        </div>

        <p className="log-close">{changelog.closing}</p>
      </div>
    </section>
  )
}
