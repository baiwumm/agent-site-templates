import { useState } from 'react';
import { Check, CheckCircle, RotateCcw } from 'lucide-react';
import { checklistContent, type SlideMeta } from '../../content';
import { SlideFrame } from '../ui';

export default function ChecklistSlide({ meta }: { meta: SlideMeta }) {
  const [checked, setChecked] = useState<string[]>([]);

  const toggle = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const count = checked.length;
  const allChecked = count === checklistContent.items.length;

  const headExtra = (
    <span className="slide-badge slide-badge-indigo">
      <CheckCircle size={13} aria-hidden="true" />
      {count} / {checklistContent.items.length} VERIFIED
    </span>
  );

  return (
    <SlideFrame meta={meta} headExtra={headExtra}>
      <div className="flex items-center justify-between gap-4 mb-3.5 shrink-0 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap flex-1 min-w-50">
          <span className="text-[12.5px] text-muted">{checklistContent.headerNote}</span>
          <div className="w-32 h-1.5 rounded-full bg-rule overflow-hidden" aria-hidden="true">
            <div
              className="h-full bg-diag rounded-full transition-all duration-300"
              style={{ width: `${(count / checklistContent.items.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => setChecked(allChecked ? [] : checklistContent.items.map((item) => item.id))}
            className="h-8 px-3 rounded-md bg-blueprint-soft border border-blueprint-line text-blueprint font-mono text-[11.5px] font-semibold hover:bg-blueprint hover:text-white transition-colors"
          >
            {allChecked ? checklistContent.resetLabel : checklistContent.checkAllLabel}
          </button>
          <button
            type="button"
            onClick={() => setChecked([])}
            className="h-8 px-2.5 rounded-md bg-card border border-rule text-muted hover:text-ink font-mono text-[11.5px] inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw size={12} aria-hidden="true" />
            {checklistContent.resetLabel}
          </button>
        </div>
      </div>

      <div className="checklist-grid">
        {checklistContent.items.map((item) => {
          const isChecked = checked.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggle(item.id)}
              className={`card text-left p-4 flex flex-col transition-all duration-200 hover:-translate-y-0.5 print:transform-none ${
                isChecked ? 'border-diag bg-diag-soft/40' : 'hover:border-blueprint-line'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                    isChecked ? 'bg-diag border-diag text-white' : 'bg-card border-rule-strong text-transparent'
                  }`}
                  aria-hidden="true"
                >
                  <Check size={14} strokeWidth={3} />
                </span>
                <span className={`font-mono text-[13px] font-semibold ${isChecked ? 'text-diag-deep' : 'text-faint'}`}>{item.code}</span>
              </div>

              <h3 className="font-display font-bold text-[15.5px] text-ink leading-snug mt-2.5">{item.title}</h3>
              <p className="text-[12px] text-muted leading-snug mt-1.5 mb-3">{item.detail}</p>

              <code className="font-mono text-[10.5px] leading-snug text-blueprint bg-blueprint-soft/70 rounded px-2 py-1.5 mt-auto block">
                {item.verify}
              </code>
            </button>
          );
        })}
      </div>
    </SlideFrame>
  );
}
