import { useState } from 'react';
import { CheckCircle, FileText, Info, RotateCcw } from 'lucide-react';
import { uiContent, type QuizContent, type SlideMeta } from '../../content';
import { releasePointerFocus } from '../../lib/format';
import { SlideFrame } from '../ui';

export default function QuizSlide({ meta, quiz }: { meta: SlideMeta; quiz: QuizContent }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const votes = quiz.baseVotes.map((count, i) => count + (selectedIndex === i ? 1 : 0));
  const totalVotes = votes.reduce((sum, n) => sum + n, 0);
  const baseTotal = quiz.baseVotes.reduce((sum, n) => sum + n, 0);
  const showBars = selectedIndex !== null || revealed;

  const choose = (index: number) => {
    setSelectedIndex(index);
    setRevealed(true);
  };

  const reset = () => {
    setSelectedIndex(null);
    setRevealed(false);
  };

  const isCorrectPick = selectedIndex !== null && selectedIndex === quiz.correctIndex;
  const correctOption = quiz.options[quiz.correctIndex];

  return (
    <SlideFrame meta={meta}>
      <div className="quiz-grid">
        {/* Left: scenario + 4 clickable options */}
        <div className="card p-4 sm:p-5 lg:p-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="card-kicker">{quiz.contextLabel}</span>
            <span className="font-mono text-[10.5px] font-semibold text-blueprint bg-blueprint-soft border border-blueprint-line rounded px-2 py-1 tracking-wide">
              {quiz.topicTag}
            </span>
          </div>

          <div className="mt-3 rounded-md bg-paper border border-rule px-3.5 py-2.5 font-mono text-[12px] lg:text-[12.5px] leading-relaxed text-ink-soft">
            {quiz.scenario}
          </div>

          <h3 className="font-display font-semibold text-[17px] lg:text-[18px] text-ink leading-snug mt-3.5 mb-0">{quiz.question}</h3>

          <div className="mt-3.5 space-y-2.5 flex-1 flex flex-col justify-center" role="group" aria-label="Poll options">
            {quiz.options.map((option, index) => {
              const isSelected = selectedIndex === index;
              const isRight = index === quiz.correctIndex;
              const showCorrect = revealed && isRight;
              const showWrongPick = revealed && isSelected && !isRight;

              let cardCls = 'bg-card border-rule hover:border-blueprint hover:bg-blueprint-soft/40';
              let badgeCls = 'bg-paper text-ink-soft border-rule';
              if (showCorrect) {
                cardCls = 'bg-diag-soft border-diag';
                badgeCls = 'bg-diag text-white border-diag';
              } else if (showWrongPick) {
                cardCls = 'bg-breakout-soft border-breakout';
                badgeCls = 'bg-breakout text-white border-breakout';
              } else if (isSelected) {
                cardCls = 'bg-blueprint-soft border-blueprint';
                badgeCls = 'bg-blueprint text-white border-blueprint';
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={(e) => {
                    choose(index);
                    releasePointerFocus(e);
                  }}
                  aria-pressed={isSelected}
                  className={`w-full text-left rounded-lg border px-3.5 py-2.5 lg:py-2.5 flex items-start gap-3 transition-all duration-200 ${cardCls}`}
                >
                  <span
                    className={`w-7 h-7 rounded-md font-mono text-[12.5px] font-semibold flex items-center justify-center shrink-0 border ${badgeCls}`}
                  >
                    {option.id}
                  </span>
                  <span className="text-[13px] lg:text-[13.5px] leading-snug text-ink font-medium flex-1 pt-0.5">{option.text}</span>
                  {showCorrect ? (
                    <CheckCircle size={18} className="text-diag shrink-0 mt-0.5" aria-label={uiContent.correctBadge} />
                  ) : isSelected ? (
                    <span className="font-mono text-[10px] font-semibold text-blueprint shrink-0 mt-1 uppercase">{uiContent.yourVoteBadge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: simulated vote bars + rationale */}
        <div className="flex flex-col gap-3.5 min-h-0">
          <div className="card p-4 lg:p-5 flex-1 flex flex-col justify-between min-h-0">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="card-kicker">{uiContent.simulatedRoomLabel}</span>
                <span className="font-mono text-[12px] font-semibold text-ink tabular-nums">
                  {totalVotes} {uiContent.votesLabel}
                </span>
              </div>
              <p className="text-[12.5px] text-muted mt-1.5 mb-0 leading-snug">
                {selectedIndex === null
                  ? revealed
                    ? 'Instructor reveal — simulated cohort tally shown below.'
                    : quiz.votePrompt
                  : `Your vote counted (${baseTotal} simulated + 1 from you). Click another option to change.`}
              </p>

              <div className="mt-4 space-y-3">
                {quiz.options.map((option, index) => {
                  const pct = showBars ? (votes[index] / totalVotes) * 100 : 0;
                  const isRight = index === quiz.correctIndex;
                  const barColor =
                    revealed && isRight
                      ? '#059669'
                      : revealed && selectedIndex === index && !isRight
                        ? '#D97706'
                        : selectedIndex === index
                          ? '#2A45D4'
                          : '#6C84E8';
                  return (
                    <div key={option.id}>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[12.5px] font-medium text-ink truncate">
                          <span className="font-mono font-semibold text-muted mr-1.5">{option.id}</span>
                          {option.short}
                        </span>
                        <span className="font-mono text-[11.5px] font-semibold text-ink-soft shrink-0 tabular-nums">
                          {showBars ? `${pct.toFixed(1)}%` : '—'}
                        </span>
                      </div>
                      <div className="h-3.5 rounded-md bg-paper border border-rule overflow-hidden">
                        <div
                          className="h-full rounded-sm"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: barColor,
                            opacity: showBars ? 1 : 0.35,
                            transition: 'width 320ms cubic-bezier(0.22, 0.61, 0.36, 1), background-color 200ms ease',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!showBars ? (
              <div className="mt-4 mb-1 rounded-lg bg-paper border border-dashed border-blueprint-line p-3.5">
                <div className="font-mono text-[10px] font-semibold text-blueprint tracking-wider uppercase">
                  {quiz.guideTitle}
                </div>
                <ul className="mt-2.5 mb-0 pl-4 list-disc space-y-1.5 text-[12px] text-ink-soft leading-snug">
                  {quiz.guideSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-4 pt-3.5 border-t border-rule flex items-center gap-2.5 flex-wrap no-print">
              <button
                type="button"
                onClick={(e) => {
                  setRevealed((r) => !r);
                  releasePointerFocus(e);
                }}
                aria-expanded={revealed}
                className={`h-9 px-3.5 rounded-md text-[13px] font-semibold inline-flex items-center gap-2 transition-colors border ${
                  revealed
                    ? 'bg-paper text-ink border-rule-strong hover:bg-blueprint-soft'
                    : 'bg-blueprint text-white border-blueprint hover:bg-blueprint-deep'
                }`}
              >
                {revealed ? <Info size={15} aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />}
                {revealed ? quiz.hideLabel : quiz.revealLabel}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  reset();
                  releasePointerFocus(e);
                }}
                className="h-9 px-3 rounded-md text-[12.5px] font-medium text-muted hover:text-ink bg-paper border border-rule inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw size={13} aria-hidden="true" />
                {quiz.resetLabel}
              </button>
            </div>
          </div>

          {/* Screen interactive rationale callout */}
          {revealed ? (
            <div
              className={`rounded-lg border p-4 no-print ${
                selectedIndex === null || isCorrectPick
                  ? 'bg-diag-soft border-diag-line'
                  : 'bg-breakout-soft border-breakout-line'
              }`}
              role="status"
            >
              <div className="flex items-start gap-2.5">
                {selectedIndex === null || isCorrectPick ? (
                  <CheckCircle size={18} className="text-diag shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Info size={18} className="text-breakout shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <div className="font-display font-semibold text-[14px] text-ink leading-snug">
                    {selectedIndex !== null
                      ? isCorrectPick
                        ? `Correct — ${correctOption.short}`
                        : `Good hypothesis — but option ${quiz.options[quiz.correctIndex].id} is the resilient call`
                      : quiz.rationaleTitle}
                  </div>
                  {selectedIndex !== null && quiz.options[selectedIndex] ? (
                    <p className="text-[12.5px] text-ink-soft leading-snug mt-1.5 mb-0">{quiz.options[selectedIndex].feedback}</p>
                  ) : null}
                  <ul className="mt-2 mb-0 pl-4 list-disc space-y-1 text-[12.5px] text-ink-soft leading-snug">
                    {quiz.rationalePoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}

          {/* Print handout answer key (always crisp and complete on paper) */}
          <div className="print-only rounded-lg border border-diag-line bg-diag-soft p-3.5">
            <div className="font-mono text-[10.5px] font-semibold text-diag-deep uppercase tracking-wider">
              {quiz.printedKeyLabel} · Option {correctOption.id}
            </div>
            <div className="font-display font-semibold text-[13.5px] text-ink mt-1 leading-snug">{correctOption.text}</div>
            <ul className="mt-1.5 mb-0 pl-4 list-disc text-[11.5px] text-ink-soft leading-snug space-y-0.5">
              {quiz.rationalePoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
