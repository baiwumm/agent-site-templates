import type { ProjectId } from '../content'

/**
 * Original geometric system-flow schematics, one per project.
 * Colors come from the semantic Tailwind tokens so both themes stay legible.
 */
export function ProjectDiagram({ id, label }: { id: ProjectId; label: string }) {
  const accentMarker = `arrow-${id}`
  const oliveMarker = `arrow-${id}-olive`

  return (
    <svg
      viewBox="0 0 560 240"
      role="img"
      aria-label={label}
      className="h-auto w-full max-w-full"
    >
      <title>{label}</title>
      <defs>
        <marker
          id={accentMarker}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M0 1L9 5L0 9z" className="fill-accent" />
        </marker>
        <marker
          id={oliveMarker}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path d="M0 1L9 5L0 9z" className="fill-olive" />
        </marker>
      </defs>

      {id === 'ledgerline' && (
        <g>
          <text x="83" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">
            CLI INPUT
          </text>
          <text x="272" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">
            STORAGE
          </text>
          <text x="473" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">
            REPORTS
          </text>

          <rect x="14" y="48" width="138" height="144" rx="4" className="fill-surface stroke-ink" strokeWidth={1.6} />
          <line x1="14" y1="72" x2="152" y2="72" className="stroke-line" strokeWidth={1.5} />
          <circle cx="26" cy="60" r="3" className="fill-accent" />
          <circle cx="38" cy="60" r="3" className="fill-olive" />
          <circle cx="50" cy="60" r="3" className="fill-line" />
          <text x="26" y="96" fontSize={12} className="fill-muted font-mono">$ ledger</text>
          <text x="26" y="118" fontSize={12} className="fill-ink font-mono">add inv-04</text>
          <path d="M26 137l3 3 6-6" fill="none" className="stroke-olive" strokeWidth={1.8} />
          <text x="40" y="142" fontSize={11} className="fill-olive font-mono">balanced</text>
          <rect x="24" y="154" width="118" height="26" rx="2" strokeDasharray="3 3" className="fill-tint stroke-line" />
          <text x="32" y="171" fontSize={11} className="fill-muted font-mono">double entry</text>

          <path d="M152 120h64" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <text x="184" y="108" fontSize={11} textAnchor="middle" className="fill-muted font-mono">append</text>

          <path d="M220 66v94c0 8.8 23.3 16 52 16s52-7.2 52-16V66z" className="fill-tint stroke-accent" strokeWidth={2} />
          <ellipse cx="272" cy="66" rx="52" ry="15" className="fill-surface stroke-accent" strokeWidth={2} />
          <path d="M220 94c0 8.8 23.3 16 52 16s52-7.2 52-16" fill="none" className="stroke-line" strokeWidth={1.5} />
          <text x="272" y="134" fontSize={14} textAnchor="middle" fontWeight="600" className="fill-ink font-mono">SQLite</text>
          <text x="272" y="150" fontSize={10} textAnchor="middle" className="fill-muted font-mono">journal.db</text>
          <text x="272" y="206" fontSize={11} textAnchor="middle" className="fill-muted font-mono">local file · ACID</text>

          <path d="M324 120h34V79h42" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M324 120h34v41h42" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />

          <rect x="400" y="50" width="146" height="58" rx="4" className="fill-surface stroke-ink" strokeWidth={1.5} />
          <text x="412" y="72" fontSize={12} fontWeight="600" className="fill-ink font-mono">ledger.csv</text>
          <path d="M412 84h122M412 95h96" className="stroke-line" strokeWidth={1.8} />

          <rect x="400" y="132" width="146" height="58" rx="4" className="fill-surface stroke-ink" strokeWidth={1.5} />
          <text x="412" y="154" fontSize={12} fontWeight="600" className="fill-ink font-mono">closeout.txt</text>
          <rect x="412" y="167" width="48" height="9" className="fill-olive" />
          <rect x="464" y="167" width="30" height="9" className="fill-accent" />
          <rect x="498" y="167" width="36" height="9" className="fill-line" />
        </g>
      )}

      {id === 'hookridge' && (
        <g>
          <text x="66" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.4" className="fill-muted font-mono">INTAKE</text>
          <text x="194" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.4" className="fill-muted font-mono">DEDUPE</text>
          <text x="342" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.4" className="fill-muted font-mono">RETRY LANES</text>
          <text x="489" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.4" className="fill-muted font-mono">SERVICES</text>

          <rect x="14" y="88" width="104" height="64" rx="4" className="fill-surface stroke-ink" strokeWidth={1.6} />
          <text x="66" y="114" fontSize={13} textAnchor="middle" fontWeight="600" className="fill-ink font-mono">HTTP POST</text>
          <text x="66" y="134" fontSize={11} textAnchor="middle" className="fill-olive font-mono">202 Accepted</text>

          <path d="M118 120h24" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />

          <rect x="146" y="88" width="96" height="64" rx="4" className="fill-tint stroke-accent" strokeWidth={1.6} />
          <text x="194" y="113" fontSize={11} textAnchor="middle" fontWeight="600" className="fill-ink font-mono">Idempotency</text>
          <text x="194" y="133" fontSize={11} textAnchor="middle" className="fill-muted font-mono">key check</text>

          <path d="M242 120h22M264 63v128" fill="none" className="stroke-muted" strokeWidth={1.5} />
          <path d="M264 63h18" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M264 127h18" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M264 191h18" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />

          {[48, 112, 176].map((y, lane) => (
            <g key={y}>
              <rect x="284" y={y} width="116" height="30" rx="3" className="fill-canvas stroke-line" strokeWidth={1.5} />
              <rect x="292" y={y + 7} width="20" height="16" rx="2" className={lane === 1 ? 'fill-tint stroke-accent' : 'fill-accent'} strokeWidth={1.2} />
              <rect x="318" y={y + 7} width="20" height="16" rx="2" className="fill-tint stroke-accent" strokeWidth={1.2} />
              {lane !== 2 && (
                <rect x="344" y={y + 7} width="20" height="16" rx="2" className="fill-tint stroke-accent" strokeWidth={1.2} />
              )}
            </g>
          ))}

          <path d="M400 63h28" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M400 127h28" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M400 191h28" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />

          {[
            { y: 46, label: 'Billing' },
            { y: 110, label: 'Notify' },
            { y: 174, label: 'Archive' },
          ].map((service) => (
            <g key={service.label}>
              <rect x="432" y={service.y} width="114" height="34" rx="3" className="fill-surface stroke-ink" strokeWidth={1.5} />
              <text x="489" y={service.y + 22} fontSize={12} textAnchor="middle" className="fill-ink font-mono">
                {service.label}
              </text>
            </g>
          ))}

          <path
            d="M489 208v20H342v-22"
            fill="none"
            strokeDasharray="5 4"
            className="stroke-olive"
            strokeWidth={1.6}
            markerEnd={`url(#${oliveMarker})`}
          />
          <text x="415" y="222" fontSize={10} textAnchor="middle" className="fill-olive font-mono">
            exponential backoff
          </text>
        </g>
      )}

      {id === 'canopy-kit' && (
        <g>
          <rect x="20" y="8" width="520" height="30" rx="4" className="fill-surface stroke-olive" strokeWidth={1.4} />
          {[
            { x: 120, label: 'Keyboard' },
            { x: 270, label: 'ARIA roles' },
            { x: 420, label: 'Focus ring' },
          ].map((badge) => (
            <g key={badge.label}>
              <circle cx={badge.x - 30} cy="23" r="7" className="fill-olive" />
              <path d={`M${badge.x - 33} 23l2.5 2.5 4.5-4.5`} fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              <text x={badge.x - 14} y="27" fontSize={12} textAnchor="start" className="fill-ink font-mono">
                {badge.label}
              </text>
            </g>
          ))}

          <path d="M147 72v-28" fill="none" className="stroke-olive" strokeWidth={1.8} markerEnd={`url(#${oliveMarker})`} />
          <path d="M413 72v-28" fill="none" className="stroke-olive" strokeWidth={1.8} markerEnd={`url(#${oliveMarker})`} />

          {[
            { x: 32, name: 'React', pkg: '@canopy/react' },
            { x: 298, name: 'Vue', pkg: '@canopy/vue' },
          ].map((card) => (
            <g key={card.name}>
              <rect x={card.x} y="72" width="230" height="94" rx="4" className="fill-surface stroke-ink" strokeWidth={1.6} />
              <text x={card.x + 18} y="98" fontSize={14} fontWeight="600" className="fill-ink font-mono">
                {card.name}
              </text>
              <text x={card.x + 212} y="97" fontSize={11} textAnchor="end" className="fill-muted font-mono">
                {card.pkg}
              </text>
              <rect x={card.x + 18} y="112" width="88" height="26" rx="3" className="fill-tint stroke-accent" strokeWidth={1.5} />
              <text x={card.x + 62} y="129" fontSize={11} textAnchor="middle" className="fill-ink font-mono">Button</text>
              <rect x={card.x + 122} y="114" width="46" height="22" rx="11" className="fill-tint stroke-olive" strokeWidth={1.5} />
              <circle cx={card.x + 156} cy="125" r="7" className="fill-olive" />
              <rect x={card.x + 182} y="112" width="30" height="26" rx="3" strokeDasharray="3 3" className="stroke-accent" strokeWidth={1.4} fill="none" />
              <line x1={card.x + 190} y1="125" x2={card.x + 204} y2="125" className="stroke-accent" strokeWidth={1.5} />
            </g>
          ))}

          <path d="M147 192v-20" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M413 192v-20" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />

          <rect x="20" y="192" width="520" height="36" rx="4" className="fill-tint stroke-line" strokeWidth={1.5} />
          <rect x="20" y="192" width="5" height="36" className="fill-accent" />
          <text x="280" y="215" fontSize={13} textAnchor="middle" fontWeight="600" className="fill-ink font-mono">
            design tokens · focus ring · contrast · motion
          </text>
        </g>
      )}

      {id === 'fern-build' && (
        <g>
          <text x="74" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">SOURCES</text>
          <text x="270" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">INCREMENTAL GRAPH</text>
          <text x="481" y="24" fontSize={10} textAnchor="middle" letterSpacing="1.5" className="fill-muted font-mono">OUTPUT</text>

          <rect x="18" y="52" width="104" height="110" rx="3" className="fill-tint stroke-line" strokeWidth={1.5} />
          <rect x="28" y="64" width="104" height="110" rx="3" className="fill-tint stroke-line" strokeWidth={1.5} />
          <rect x="38" y="76" width="104" height="116" rx="3" className="fill-surface stroke-ink" strokeWidth={1.6} />
          <rect x="48" y="88" width="26" height="20" rx="2" className="fill-accent" />
          <text x="61" y="102" fontSize={10} textAnchor="middle" fontWeight="700" className="fill-on-accent font-mono">MD</text>
          <text x="80" y="103" fontSize={11} className="fill-ink font-mono">.md</text>
          <path d="M50 122h80M50 134h66M50 146h72M50 158h50" className="stroke-line" strokeWidth={2} />
          <text x="50" y="180" fontSize={10} className="fill-muted font-mono">notes.md</text>

          <path d="M142 134h54" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <text x="169" y="122" fontSize={10} textAnchor="middle" className="fill-muted font-mono">watch</text>

          <rect x="200" y="64" width="140" height="128" rx="4" className="fill-surface stroke-accent" strokeWidth={2} />
          <text x="270" y="88" fontSize={12} textAnchor="middle" fontWeight="600" className="fill-ink font-mono">Build DAG</text>
          <path d="M250 108h38M305 118l-18 22M233 118l20 22" fill="none" className="stroke-muted" strokeWidth={1.5} />
          <rect x="216" y="98" width="34" height="20" rx="2" className="fill-tint stroke-ink" strokeWidth={1.3} />
          <rect x="288" y="98" width="34" height="20" rx="2" className="fill-accent" />
          <rect x="252" y="140" width="36" height="20" rx="2" className="fill-tint stroke-ink" strokeWidth={1.3} />
          <text x="270" y="182" fontSize={10} textAnchor="middle" className="fill-olive font-mono">1 changed file</text>

          <path d="M340 96h22V65h50" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M340 128h72" fill="none" className="stroke-accent" strokeWidth={1.8} markerEnd={`url(#${accentMarker})`} />
          <path d="M340 160h22v30h50" fill="none" className="stroke-olive" strokeWidth={1.8} markerEnd={`url(#${oliveMarker})`} />

          <rect x="416" y="40" width="130" height="50" rx="3" className="fill-surface stroke-ink" strokeWidth={1.5} />
          <text x="430" y="63" fontSize={12} fontWeight="600" className="fill-ink font-mono">index.html</text>
          <text x="430" y="80" fontSize={10} className="fill-olive font-mono">zero client JS</text>

          <rect x="416" y="103" width="130" height="50" rx="3" className="fill-surface stroke-ink" strokeWidth={1.5} />
          <text x="430" y="126" fontSize={12} fontWeight="600" className="fill-ink font-mono">post.html</text>
          <text x="430" y="143" fontSize={10} className="fill-muted font-mono">semantic HTML</text>

          <rect x="416" y="166" width="130" height="48" rx="3" className="fill-tint stroke-olive" strokeWidth={1.6} />
          <text x="430" y="188" fontSize={12} fontWeight="600" className="fill-ink font-mono">search.idx</text>
          <text x="430" y="204" fontSize={10} className="fill-muted font-mono">local index</text>
        </g>
      )}
    </svg>
  )
}
