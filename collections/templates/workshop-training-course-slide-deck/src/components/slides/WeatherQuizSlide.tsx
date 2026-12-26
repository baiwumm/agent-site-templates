import { CloudLightning } from 'lucide-react';
import { weatherQuiz, type SlideMeta } from '../../content';
import { WeatherSkyArt } from '../art/FieldArt';
import QuizPollPanel from '../QuizPollPanel';
import SlideChrome from '../SlideChrome';

export default function WeatherQuizSlide({ meta }: { meta: SlideMeta }) {
  return (
    <SlideChrome
      meta={meta}
      tag={<span className="specimen-chip">Field poll 2 of 2 · independent tally</span>}
      footNote={weatherQuiz.printKey}
    >
      <div className="weather-quiz-grid">
        <div className="flex flex-col min-h-0">
          <div className="specimen-card paper-grain-cream p-3 overflow-hidden">
            <div className="washi-strip" style={{ top: -7, left: '50%', marginLeft: -52, transform: 'rotate(2deg)' }} />
            <div className="flex items-center justify-between mb-2 mt-1 px-1">
              <span className="font-mono text-[11.5px] font-bold text-berry uppercase tracking-widest">{weatherQuiz.contextBadge}</span>
              <CloudLightning size={16} className="text-muted" aria-hidden="true" />
            </div>
            <WeatherSkyArt />
          </div>
          <div className="mt-3 bg-manila border border-rule-strong rounded-md p-3 space-y-1">
            {weatherQuiz.contextLines.map((line) => (
              <p key={line} className="font-mono text-[12.5px] text-moss leading-snug m-0 flex items-start gap-2">
                <span className="text-berry">•</span>
                <span>{line}</span>
              </p>
            ))}
          </div>

          <div className="mt-3 bg-fern-soft/65 border border-fern/30 rounded-md p-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-fern m-0">Flash-to-thunder count</p>
            <p className="text-[12.5px] leading-snug text-ink mt-1 mb-0">
              Count seconds between flash and thunder: every 5 seconds is roughly 1.5 km. Shortening intervals mean the storm is moving closer.
            </p>
          </div>
        </div>
        <QuizPollPanel quiz={weatherQuiz} />
      </div>
    </SlideChrome>
  );
}
