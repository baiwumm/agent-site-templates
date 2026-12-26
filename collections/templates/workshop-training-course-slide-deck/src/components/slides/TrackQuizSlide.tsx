import { Ruler } from 'lucide-react';
import { trackQuiz, type SlideMeta } from '../../content';
import { TrackImpressionArt } from '../art/FieldArt';
import QuizPollPanel from '../QuizPollPanel';
import SlideChrome from '../SlideChrome';

export default function TrackQuizSlide({ meta }: { meta: SlideMeta }) {
  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Field poll 1 of 2 · independent tally</span>}
      footNote={trackQuiz.printKey}
    >
      <div className="track-quiz-grid">
        <div className="flex flex-col min-h-0">
          <div className="specimen-card paper-grain-cream p-3 overflow-hidden">
            <div className="washi-strip washi-berry" style={{ top: -7, left: '50%', marginLeft: -52, transform: 'rotate(-2deg)' }} />
            <div className="flex items-center justify-between mb-2 mt-1 px-1">
              <span className="font-mono text-[11.5px] font-bold text-berry uppercase tracking-widest">{trackQuiz.contextBadge}</span>
              <Ruler size={15} className="text-muted" aria-hidden="true" />
            </div>
            <TrackImpressionArt />
          </div>
          <div className="mt-3 bg-manila border border-rule-strong rounded-md p-3 space-y-1">
            {trackQuiz.contextLines.map((line) => (
              <p key={line} className="font-mono text-[12.5px] text-moss leading-snug m-0 flex items-start gap-2">
                <span className="text-berry">•</span>
                <span>{line}</span>
              </p>
            ))}
          </div>

          <div className="mt-3 bg-fern-soft/65 border border-fern/30 rounded-md p-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-fern m-0">Photographing tracks</p>
            <p className="text-[12.5px] leading-snug text-ink mt-1 mb-0">
              Lay a rule flat beside the print, shoot straight down from directly overhead, and never pour plaster into active dens or protected sites.
            </p>
          </div>
        </div>
        <QuizPollPanel quiz={trackQuiz} />
      </div>
    </SlideChrome>
  );
}
