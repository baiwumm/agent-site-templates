import { Clock, ListChecks } from 'lucide-react';
import { brand, learningObjectives, type SlideMeta } from '../../content';
import CoverPlateArt, { FernMark } from '../art/CoverPlateArt';
import { releasePointerFocus } from '../../lib/format';

export default function SpecimenCoverSlide({ meta }: { meta: SlideMeta }) {
  return (
    <div className="slide-inner" style={{ paddingTop: 26, paddingBottom: 16 }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-moss text-pollen flex items-center justify-center ring-4 ring-manila">
            <FernMark size={32} />
          </div>
          <div>
            <p className="font-serif font-semibold text-[23px] text-moss leading-tight m-0">{brand.schoolName}</p>
            <p className="font-mono text-[11.5px] tracking-widest text-muted uppercase mt-0.5 mb-0">
              Naturalist field series · Vol. I
            </p>
          </div>
        </div>
        <div className="stamp-outline -rotate-3 px-3.5 py-1.5 text-[12px] text-berry">Field Intensive</div>
      </div>

      <div className="cover-layout">
        <div className="min-w-0 flex flex-col justify-between py-1">
          <div>
            <span className="inline-flex items-center gap-2 bg-pollen-soft border border-pollen/70 rounded px-3 py-1.5 font-mono text-[13px] font-bold text-moss">
              <Clock size={14} className="text-berry" aria-hidden="true" />
              {brand.durationTag}
            </span>

            <h1 className="cover-title mt-3">
              Reading the
              <br />
              <span className="italic text-fern">Understory</span>
            </h1>
            <div className="mt-2 flex items-center gap-3">
              <p className="font-serif italic text-[25px] text-ink-soft m-0">{brand.courseSubtitle}</p>
              <svg width="96" height="18" viewBox="0 0 96 18" aria-hidden="true" className="shrink-0">
                <path d="M 3 11 C 24 2, 52 16, 92 6" fill="none" stroke="#D49B35" strokeWidth="3" strokeLinecap="round" />
                <path d="M 22 13 C 44 8, 66 15, 86 10" fill="none" stroke="#BE5A3A" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              </svg>
            </div>

            <p className="mt-3 text-[16px] leading-snug text-ink-soft max-w-xl mb-0">
              Learn to read leaves, tracks, seasons and soil with patient eyes, a hand lens, and a notebook that never leaves your side.
            </p>
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-2 mb-2.5">
              <ListChecks size={16} className="text-berry" aria-hidden="true" />
              <span className="font-mono text-[12px] uppercase tracking-widest text-berry font-bold">
                Four field objectives
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {learningObjectives.map((obj) => (
                <div key={obj.number} className="specimen-card p-3 relative overflow-hidden">
                  <span className="absolute top-0 right-0 w-6 h-6 bg-manila/70" style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }} aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[13px] text-berry bg-berry-soft px-1.5 py-0.5 rounded-sm">
                      {obj.number}
                    </span>
                    <h2 className="font-serif font-semibold text-[17px] text-moss leading-tight m-0">{obj.title}</h2>
                  </div>
                  <p className="text-[13px] leading-snug text-ink-soft mt-1.5 mb-0">{obj.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 bg-moss text-cream rounded-lg px-4 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b-4 border-pollen">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-13 h-13 shrink-0 rounded-full bg-fern/35 border-2 border-pollen flex flex-col items-center justify-center">
                <span className="font-serif font-semibold text-[19px] text-pollen leading-none">WH</span>
              </div>
              <div className="min-w-0">
                <p className="font-serif font-semibold text-[21px] text-cream leading-tight m-0">{brand.instructorName}</p>
                <p className="text-[13.5px] text-rule mt-0.5 mb-0">
                  {brand.instructorRole} · {brand.schoolName}
                </p>
              </div>
            </div>
            <div className="shrink-0 cover-instructor-email">
              <a
                href={brand.instructorMailto}
                onClick={releasePointerFocus}
                className="font-mono text-[13px] text-pollen hover:underline"
              >
                {brand.instructorEmail}
              </a>
              <p className="font-mono text-[10.5px] text-lichen-light uppercase tracking-widest mt-1 mb-0">Course instructor</p>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex items-center justify-center">
          <CoverPlateArt />
        </div>
      </div>

      <footer className="slide-foot mt-3">
        <span>Fernhollow Field School · Reading the Understory</span>
        <span>Plate {String(meta.number).padStart(2, '0')} / 12 · Specimen cover sheet</span>
      </footer>
    </div>
  );
}
