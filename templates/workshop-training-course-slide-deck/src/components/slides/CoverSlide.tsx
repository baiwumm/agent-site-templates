import { brand, coverContent } from '../../content';
import { BrandMark } from '../ui';

function CornerCross({ className }: { className: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className={`absolute text-blueprint/30 ${className}`}>
      <path d="M9 1V17M1 9H17" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

export default function CoverSlide() {
  return (
    <div className="slide-inner blueprint-grid relative">
      <CornerCross className="top-5 left-5 hidden lg:block" />
      <CornerCross className="top-5 right-5 hidden lg:block" />
      <CornerCross className="bottom-5 left-5 hidden lg:block" />
      <CornerCross className="bottom-5 right-5 hidden lg:block" />

      {/* Top deck identity row */}
      <div className="flex items-center justify-between gap-4 shrink-0 relative z-10">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="font-display text-[17px] font-semibold text-ink tracking-tight">{brand.brandName}</span>
        </div>
        <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-muted uppercase hidden sm:inline">
          {coverContent.deckTag}
        </span>
      </div>

      {/* Hero */}
      <div className="cover-grid relative z-10">
        <div>
          <p className="font-mono text-[11.5px] lg:text-[12.5px] font-semibold tracking-[0.15em] text-blueprint uppercase">
            {coverContent.kicker}
          </p>
          <h1 className="font-display font-bold text-ink tracking-[-0.03em] leading-[1.05] text-[34px] sm:text-[44px] lg:text-[58px] mt-4 lg:mt-5 max-w-180">
            {coverContent.headline}
          </h1>
          <p className="text-muted text-[14.5px] lg:text-[16.5px] leading-relaxed mt-4 lg:mt-5 max-w-160">
            {coverContent.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 mt-6 lg:mt-8">
            <span className="inline-flex items-center h-7 px-2.5 rounded-md bg-breakout-soft border border-breakout-line text-breakout-deep font-mono text-[11px] font-semibold tracking-[0.06em]">
              {coverContent.agendaBadge}
            </span>
            {coverContent.metaChips.map((chip) => (
              <span key={chip} className="mono-chip">
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Objectives card */}
        <div className="card p-5 sm:p-6 lg:p-7">
          <p className="card-kicker">{coverContent.objectivesTitle}</p>
          <ul className="mt-4 lg:mt-5 space-y-3.5 lg:space-y-4 list-none m-0 p-0">
            {coverContent.objectives.map((item, index) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-md bg-blueprint-soft text-blueprint font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <div className="font-display font-semibold text-[15px] lg:text-[15.5px] text-ink leading-snug">{item.title}</div>
                  <div className="text-muted text-[13px] lg:text-[13.5px] leading-snug mt-1">{item.detail}</div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-rule mt-5 lg:mt-6 pt-4 lg:pt-5">
            <p className="card-kicker">{coverContent.ledByLabel}</p>
            <p className="font-display font-semibold text-[15.5px] lg:text-[16px] text-ink mt-2">{coverContent.instructor}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="slide-foot relative z-10">
        <span>
          {brand.brandName} · {brand.courseTitle}
        </span>
        <span className="text-ink-soft">01 / 12</span>
      </div>
    </div>
  );
}
