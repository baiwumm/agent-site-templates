import { ArrowUpRight, Clock, ShieldCheck, Sparkles, Target, Users } from 'lucide-react';
import { agendaContent, agendaModules, slides, totalAgendaMinutes } from '../../content';
import { formatHMS } from '../../lib/format';
import { SlideFrame } from '../ui';

const RULE_ICONS = [Target, ShieldCheck, Sparkles, Users];
const TONE_BAR: Record<string, string> = {
  indigo: 'bg-blueprint',
  amber: 'bg-breakout',
  emerald: 'bg-diag',
};

export default function AgendaSlide({
  meta,
  onJumpTo,
  elapsedSeconds,
}: {
  meta: (typeof slides)[number];
  onJumpTo: (index: number) => void;
  elapsedSeconds: number;
}) {
  const elapsedMinutes = elapsedSeconds / 60;
  const pacingPct = Math.min(100, (elapsedMinutes / totalAgendaMinutes) * 100);
  let currentModuleIndex = 0;
  agendaModules.forEach((m, i) => {
    if (elapsedMinutes >= m.startMin) currentModuleIndex = i;
  });

  return (
    <SlideFrame meta={meta}>
      <div className="agenda-layout">
        <div className="flex flex-col justify-between gap-3 min-h-0">
          <div className="space-y-3 flex-1 flex flex-col justify-between">
            {agendaModules.map((m, index) => {
              const [start, end] = m.timeWindow.split('–');
              const isCurrent = index === currentModuleIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={(e) => {
                    onJumpTo(m.startSlideIndex);
                    e.currentTarget.blur();
                  }}
                  className={`card text-left p-4 lg:px-5 lg:py-3.5 relative overflow-hidden group transition-all duration-200 hover:border-blueprint-line hover:-translate-y-0.5 print:transform-none ${
                    isCurrent ? 'border-blueprint-line ring-1 ring-blueprint/20' : ''
                  }`}
                >
                  <span className={`absolute left-0 top-0 bottom-0 w-1 ${TONE_BAR[m.tone]}`} aria-hidden="true" />
                  <div className="flex items-center gap-4 lg:gap-5 flex-wrap sm:flex-nowrap">
                    <div className="w-21.5 shrink-0">
                      <div className="font-mono text-[11px] text-muted font-medium">
                        {start}–{end}
                      </div>
                      <div className="font-display text-[22px] lg:text-[24px] font-bold text-ink leading-tight mt-0.5">
                        {m.durationMin}
                        <span className="font-mono text-[12px] font-medium text-muted ml-1">min</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-[12px] font-semibold text-blueprint">{m.code}</span>
                        <h3 className="font-display text-[17px] lg:text-[19px] font-bold text-ink leading-tight">{m.title}</h3>
                        {isCurrent ? (
                          <span className="font-mono text-[10px] font-semibold text-diag-deep bg-diag-soft border border-diag-line rounded px-1.5 py-0.5">
                            NOW
                          </span>
                        ) : null}
                      </div>
                      <p className="text-muted text-[12.5px] lg:text-[13px] mt-1.5 leading-snug">{m.focus.join('  ·  ')}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                      <span className="mono-chip">{m.slideRange}</span>
                      <ArrowUpRight
                        size={16}
                        className="text-muted group-hover:text-blueprint transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 flex-wrap text-[12px] text-muted print:text-[12px]">
            <span className="font-mono">{agendaContent.totalLabel}</span>
            <span className="print-hide">{agendaContent.footerNote}</span>
          </div>
        </div>

        {/* Lab rules + live session pacing */}
        <div className="flex flex-col gap-4 min-h-0">
          <div className="card p-5 lg:p-6 flex-1">
            <div className="flex items-center justify-between">
              <p className="card-kicker">{agendaContent.rulesTitle}</p>
              <span className="mono-chip text-blueprint border-blueprint-line bg-blueprint-soft">
                {agendaContent.agendaBadge}
              </span>
            </div>
            <ul className="mt-4 space-y-4 list-none m-0 p-0">
              {agendaContent.rules.map((rule, i) => {
                const Icon = RULE_ICONS[i % RULE_ICONS.length];
                return (
                  <li key={rule.title} className="flex items-start gap-3.5">
                    <span className="w-9 h-9 rounded-md bg-paper border border-rule flex items-center justify-center text-blueprint shrink-0">
                      <Icon size={18} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-display font-semibold text-[15px] text-ink">{rule.title}</div>
                      <div className="text-muted text-[13px] leading-snug mt-1">{rule.detail}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card p-4 lg:px-5 lg:py-4 bg-paper">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 card-kicker text-ink-soft">
                <Clock size={14} className="text-diag" aria-hidden="true" />
                {agendaContent.sessionClockLabel}
              </span>
              <span className="font-mono text-[20px] font-semibold text-ink tabular-nums">{formatHMS(elapsedSeconds)}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-rule overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-blueprint rounded-full transition-all duration-300"
                style={{ width: `${pacingPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11.5px] text-muted font-mono">
              <span>0 min</span>
              <span>
                Module 0{currentModuleIndex + 1} window · {totalAgendaMinutes} min
              </span>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
