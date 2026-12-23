import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, CheckCircle, Copy, Mail, Printer } from 'lucide-react';
import { brand, closingContent, type SlideMeta } from '../../content';
import { SlideFrame } from '../ui';

export default function ClosingSlide({ meta, onOpenLabPack }: { meta: SlideMeta; onOpenLabPack: () => void }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(brand.contactEmail);
    } catch {
      const area = document.createElement('textarea');
      area.value = brand.contactEmail;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SlideFrame meta={meta}>
      <div className="closing-grid">
        {/* Left: Q&A + contact + lab repo */}
        <div className="flex flex-col gap-4 min-h-0">
          <div className="card p-5 shrink-0">
            <div className="card-kicker text-blueprint">{closingContent.qaTag}</div>
            <h3 className="font-display font-bold text-[21px] text-ink mt-1.5 m-0">{closingContent.qaTitle}</h3>
            <div className="mt-3.5 space-y-2.5">
              {closingContent.qaPrompts.map((prompt, i) => (
                <div key={prompt} className="flex items-center gap-3 rounded-md bg-paper border border-rule px-3.5 py-2.5">
                  <span className="font-mono text-[11.5px] font-semibold text-blueprint shrink-0">0{i + 1}</span>
                  <span className="text-[13.5px] font-medium text-ink leading-snug">{prompt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 flex-1 min-h-0 print:grid-cols-2">
            {/* Contact */}
            <div className="card p-4 lg:p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 card-kicker text-muted">
                  <Mail size={14} className="text-blueprint" aria-hidden="true" />
                  {closingContent.contactLabel}
                </div>
                <a
                  href={`mailto:${brand.contactEmail}`}
                  className="font-mono text-[13px] lg:text-[13.5px] font-semibold text-blueprint break-all mt-3 block hover:underline"
                >
                  {closingContent.email}
                </a>
                <p className="text-[12px] text-muted mt-1.5 mb-0 leading-snug">{brand.brandDescriptor} — Q&A follow-up and lab reviews.</p>
              </div>
              <button
                type="button"
                onClick={copyEmail}
                className="mt-4 h-9 px-3 rounded-md bg-paper border border-rule hover:border-blueprint-line hover:text-blueprint text-ink-soft text-[12.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors no-print self-start"
              >
                {copied ? <Check size={14} className="text-diag" /> : <Copy size={14} />}
                {copied ? closingContent.copiedLabel : closingContent.copyLabel}
              </button>
            </div>

            {/* Lab Repo */}
            <div className="card p-4 lg:p-5 flex flex-col justify-between bg-blueprint-soft/40 border-blueprint-line">
              <div>
                <div className="flex items-center gap-2 card-kicker text-blueprint">
                  <BookOpen size={14} className="text-blueprint" aria-hidden="true" />
                  LAB MATERIALS
                </div>
                <h4 className="font-display font-bold text-[16px] text-ink mt-2 leading-tight">{closingContent.labPack.title}</h4>
                <p className="text-[12px] text-muted leading-snug mt-1.5 mb-0">{closingContent.labPack.subtitle}</p>
              </div>
              <div className="mt-4 flex items-center gap-2 flex-wrap">
                <a
                  href="#lab-pack"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenLabPack();
                  }}
                  className="h-9 px-3 rounded-md bg-card border border-blueprint-line text-blueprint text-[12.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-blueprint hover:text-white transition-colors no-print"
                >
                  {closingContent.labPack.linkLabel}
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
                <span className="mono-chip">4 lab files</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: prominent Print handout card */}
        <div className="card border-2 border-blueprint p-6 flex flex-col justify-between min-h-0 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-blueprint" aria-hidden="true" />
          <div>
            <div className="flex items-center justify-between gap-3 mt-1">
              <span className="w-12 h-12 rounded-lg bg-blueprint text-white flex items-center justify-center shadow-sm" aria-hidden="true">
                <Printer size={24} />
              </span>
              <span className="font-mono text-[11px] font-semibold text-blueprint bg-blueprint-soft border border-blueprint-line rounded-md px-2.5 py-1">
                {closingContent.handout.badge} · 16:9
              </span>
            </div>
            <h3 className="font-display font-bold text-[26px] lg:text-[28px] text-ink tracking-tight mt-4 leading-tight m-0">
              {closingContent.handout.title}
            </h3>
            <p className="text-[14px] text-muted leading-relaxed mt-2.5 mb-0">{closingContent.handout.body}</p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full h-12 rounded-lg bg-blueprint text-white hover:bg-blueprint-deep font-semibold text-[15px] inline-flex items-center justify-center gap-2.5 shadow-sm transition-colors no-print"
            >
              <Printer size={19} aria-hidden="true" />
              {closingContent.handout.buttonLabel}
            </button>

            <div className="mt-4 rounded-md bg-paper border border-rule p-3.5">
              <div className="card-kicker text-[10px] mb-2">PRINT DIALOG SETTINGS</div>
              <ul className="m-0 p-0 list-none space-y-1.5">
                {closingContent.handout.printTips.map((tip) => (
                  <li key={tip} className="flex items-center gap-2 text-[12px] font-mono text-ink-soft">
                    <CheckCircle size={13} className="text-diag shrink-0" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-rule flex items-center justify-between gap-2 text-[11px] font-mono text-muted flex-wrap">
            <span>← → slides</span>
            <span>G grid</span>
            <span>N notes</span>
            <span>F fullscreen</span>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
}
