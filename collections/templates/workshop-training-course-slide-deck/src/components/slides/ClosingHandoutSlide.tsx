import { useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, Mail, Printer } from 'lucide-react';
import { brand, observerPledge, type SlideMeta } from '../../content';
import { copyTextToClipboard, printWhenFontsReady, releasePointerFocus } from '../../lib/format';
import { BookmarkTagArt } from '../art/FieldArt';
import { FernMark } from '../art/CoverPlateArt';

const TAKEAWAYS = [
  {
    number: '01',
    title: 'Look longer before naming.',
    detail: 'Two quiet minutes on leaf, margin and habit beat a fast guess.',
  },
  {
    number: '02',
    title: 'Measure what you can verify.',
    detail: 'Scale bars, stem counts and 1 m² quadrats outlast “lots” and “nearby”.',
  },
  {
    number: '03',
    title: 'Leave every habitat as found.',
    detail: 'Sketch and photograph; never pick protected plants or rare fungi.',
  },
];

export default function ClosingHandoutSlide({
  meta,
  onOpenJournal,
}: {
  meta: SlideMeta;
  onOpenJournal: () => void;
}) {
  const [copyFeedback, setCopyFeedback] = useState<string>('');

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(brand.instructorEmail);
    setCopyFeedback(ok ? 'Email address copied' : 'Copy blocked — select the email address');
  };

  return (
    <div className="slide-inner" style={{ paddingTop: 26, paddingBottom: 16 }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="text-moss">
            <FernMark size={30} />
          </span>
          <span className="font-serif font-semibold text-[22px] text-moss">{brand.schoolName}</span>
          <span className="font-mono text-[11.5px] text-muted tracking-widest uppercase ml-2">· Closing field pledge</span>
        </div>
        <span className="specimen-chip">Plate {String(meta.number).padStart(2, '0')} / 12 · Final folio</span>
      </div>

      <div className="closing-layout rounded-xl overflow-hidden border-2 border-rule-strong shadow-lifted">
        {/* Left moss hero with bookmark illustration */}
        <div className="bg-moss text-cream p-6 flex flex-col justify-between min-h-0 relative">
          <div className="flex items-center justify-between font-mono text-[11px] text-pollen tracking-widest uppercase">
            <span>Specimen tag &amp; bookmark</span>
            <span>No. FH–012</span>
          </div>

          <div className="bookmark-art-box mx-auto w-full flex items-center justify-center my-2">
            <BookmarkTagArt className="h-full w-auto block" />
          </div>

          <div className="border-t border-cream/20 pt-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-pollen m-0">Observer&apos;s pledge</p>
            <p className="font-serif italic text-[24px] leading-snug text-cream mt-1.5 mb-0">“{observerPledge}”</p>
          </div>
        </div>

        {/* Right handout action panel */}
        <div className="bg-cream p-6 flex flex-col justify-between min-h-0">
          <div>
            <p className="kicker-text m-0">Reading the Understory · Field observation fundamentals</p>
            <h1 className="font-serif font-semibold text-[40px] leading-tight text-moss mt-1.5 mb-0">
              Take the notebook back outside.
            </h1>

            <ol className="list-none p-0 mt-4 mb-0 space-y-2.5">
              {TAKEAWAYS.map((t) => (
                <li key={t.number} className="flex items-start gap-3">
                  <span className="w-9 h-9 shrink-0 rounded bg-manila border border-rule-strong font-mono font-bold text-[14px] text-berry flex items-center justify-center">
                    {t.number}
                  </span>
                  <div>
                    <h2 className="font-serif font-semibold text-[19px] text-moss leading-tight m-0">{t.title}</h2>
                    <p className="text-[13.5px] text-ink-soft mt-0.5 mb-0">{t.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-4 bg-manila/80 border border-rule-strong rounded-lg p-3.5">
              <p className="m-0 leading-snug">
                <span className="font-serif font-semibold text-[20px] text-moss">{brand.instructorName}</span>
                <span className="text-[13.5px] text-ink-soft"> · {brand.instructorRole}</span>
              </p>
              <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="btn-herb px-3 py-1.5 text-[12.5px]"
                  onClick={async (e) => {
                    releasePointerFocus(e);
                    await handleCopyEmail();
                  }}
                >
                  {copyFeedback === 'Email address copied' ? <Check size={14} className="text-fern" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {copyFeedback === 'Email address copied' ? 'Copied!' : 'Copy email'}
                </button>
                <a href={brand.instructorMailto} onClick={releasePointerFocus} className="btn-herb px-3 py-1.5 text-[12.5px] font-mono">
                  <Mail size={14} className="text-berry" aria-hidden="true" />
                  {brand.instructorEmail}
                </a>
                <a
                  href={brand.schoolUrl}
                  onClick={releasePointerFocus}
                  className="font-mono text-[12px] font-bold text-fern hover:underline inline-flex items-center gap-1 ml-1"
                >
                  example.org
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
              <div aria-live="polite" role="status" className="font-mono text-[11.5px] text-fern min-h-4 mt-1.5">
                {copyFeedback}
              </div>
            </div>
          </div>

          <div className="mt-3 bg-parchment border border-rule rounded-lg px-3.5 py-2.5">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-muted m-0">Inside the field journal starter</p>
            <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 text-[12.5px] text-moss">
              <span className="flex items-center gap-1.5">
                <Check size={12} className="text-fern shrink-0" aria-hidden="true" />
                Species account card template
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={12} className="text-fern shrink-0" aria-hidden="true" />
                1 m × 1 m quadrat log table
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={12} className="text-fern shrink-0" aria-hidden="true" />
                Five weekend missions
              </span>
              <span className="flex items-center gap-1.5">
                <Check size={12} className="text-fern shrink-0" aria-hidden="true" />
                Safety &amp; ethics reminders
              </span>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              className="btn-herb btn-herb-active w-full py-2.5 text-[15px]"
              onClick={(e) => {
                releasePointerFocus(e);
                onOpenJournal();
              }}
            >
              <BookOpen size={18} aria-hidden="true" />
              Download field journal starter (.md)
            </button>
            <button
              type="button"
              className="btn-herb btn-berry w-full py-2.5 text-[15px]"
              onClick={(e) => {
                releasePointerFocus(e);
                printWhenFontsReady();
              }}
            >
              <Printer size={18} aria-hidden="true" />
              Print field handout PDF
            </button>
            <p className="font-mono text-[11px] text-muted text-center m-0">
              16in × 9in pages · 12 plates · quiz answer keys included automatically
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
