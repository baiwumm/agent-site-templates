import { useState } from 'react';
import { BookOpen, CircleCheck, RotateCcw } from 'lucide-react';
import type { QuizItem, QuizOption } from '../content';
import { releasePointerFocus } from '../lib/format';

export default function QuizPollPanel({ quiz }: { quiz: QuizItem }) {
  const [userChoice, setUserChoice] = useState<QuizOption['id'] | null>(null);
  const [revealed, setRevealed] = useState(false);

  const counts = quiz.options.map((opt) => opt.seedVotes + (userChoice === opt.id ? 1 : 0));
  const totalVotes = counts.reduce((sum, n) => sum + n, 0);
  const correct = quiz.options.find((o) => o.id === quiz.correctOptionId) ?? quiz.options[0];
  const chosen = quiz.options.find((o) => o.id === userChoice) ?? null;

  return (
    <div className="flex flex-col min-h-0">
      <h2 className="font-serif font-semibold text-[23px] text-moss leading-snug m-0">{quiz.question}</h2>

      <div className="mt-3 space-y-2.5" role="group" aria-label="Quiz answer options">
        {quiz.options.map((opt, idx) => {
          const count = counts[idx];
          const pct = Math.round((count / totalVotes) * 100);
          const isPicked = userChoice === opt.id;
          const isCorrectShown = revealed && opt.id === quiz.correctOptionId;
          const showFeedback = isPicked;
          const barColor = isCorrectShown ? '#3E6B48' : isPicked ? '#BE5A3A' : '#7E9166';

          return (
            <button
              key={opt.id}
              type="button"
              className={`quiz-option-card ${isCorrectShown ? 'quiz-option-correct' : isPicked ? 'quiz-option-picked' : ''}`}
              aria-pressed={isPicked}
              onClick={(e) => {
                releasePointerFocus(e);
                setUserChoice(opt.id);
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 shrink-0 rounded font-mono font-bold text-[14px] flex items-center justify-center ${
                      isCorrectShown ? 'bg-fern text-cream' : isPicked ? 'bg-berry text-cream' : 'bg-moss text-cream'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <span className="font-bold text-[15px] text-moss leading-tight">{opt.label}</span>
                  {opt.latin ? (
                    <span className="font-serif italic text-[13px] text-muted shrink-0">{opt.latin}</span>
                  ) : null}
                  <span className="text-[12px] text-muted leading-tight">{opt.detail}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {isCorrectShown ? (
                    <span className="font-mono text-[11px] font-bold text-fern bg-cream px-1.5 py-0.5 rounded border border-fern">
                      FIELD KEY
                    </span>
                  ) : null}
                  <span className="font-mono font-bold text-[14px] text-ink">{pct}%</span>
                  <span className="font-mono text-[11.5px] text-muted">({count})</span>
                </div>
              </div>
              <div className="mt-2 h-2 rounded-full bg-manila/80 overflow-hidden" aria-hidden="true">
                <div className="quiz-bar-fill" style={{ width: `${pct}%`, backgroundColor: barColor }} />
              </div>
              {showFeedback ? (
                <p className="mt-2 mb-0 text-[13px] leading-snug text-ink-soft border-t border-rule pt-1.5">
                  <strong className="text-moss">{opt.detail}:</strong> {opt.feedback}
                </p>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3 flex-wrap">
        <span className="font-mono text-[11.5px] text-muted">
          Simulated field-group tally · {totalVotes} votes
          {userChoice ? ` (your vote: ${userChoice})` : ' · tap an option to add yours'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-herb no-print"
            aria-expanded={revealed}
            onClick={(e) => {
              releasePointerFocus(e);
              setRevealed((r) => !r);
            }}
          >
            <BookOpen size={15} aria-hidden="true" />
            {revealed ? 'Hide field key' : 'Reveal field key'}
          </button>
          <button
            type="button"
            className="btn-herb no-print"
            onClick={(e) => {
              releasePointerFocus(e);
              setUserChoice(null);
              setRevealed(false);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset poll
          </button>
        </div>
      </div>

      {revealed ? (
        <div className="mt-2.5 rounded-md border-2 border-fern bg-fern-soft px-3.5 py-2.5" role="status">
          <div className="flex items-center gap-2 text-moss font-bold text-[14px]">
            <CircleCheck size={16} className="text-fern shrink-0" aria-hidden="true" />
            <span>
              Field key — {correct.id}: {correct.label}
            </span>
          </div>
          <p className="text-[13px] leading-snug text-ink mt-1 mb-0">{quiz.rationale}</p>
        </div>
      ) : null}

      <div className="mt-2.5 bg-manila/75 border border-rule rounded-md px-3 py-2">
        <p className="text-[12.5px] leading-snug text-moss m-0">
          <strong className="text-berry font-mono text-[11px] uppercase tracking-wider mr-2">Field rule</strong>
          {quiz.tipLine}
          {chosen && !revealed ? <span className="text-muted font-mono text-[11.5px]"> · Pick recorded — reveal the field key to check.</span> : null}
        </p>
      </div>
    </div>
  );
}
