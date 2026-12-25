import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { slides, uiContent } from '../content';

function MiniThumb({ kind, active }: { kind: (typeof slides)[number]['kind']; active: boolean }) {
  const accent = active ? '#2A45D4' : '#6C84E8';
  const line = '#D8DFEE';
  return (
    <svg viewBox="0 0 180 96" className="w-full h-full block" aria-hidden="true">
      <rect x="0" y="0" width="180" height="96" fill="#FFFFFF" />
      {kind === 'cover' && (
        <>
          <rect x="14" y="14" width="12" height="12" rx="3" fill="#2A45D4" />
          <rect x="30" y="18" width="40" height="4" rx="2" fill="#131722" />
          <rect x="14" y="40" width="88" height="10" rx="3" fill="#131722" />
          <rect x="14" y="54" width="72" height="10" rx="3" fill="#131722" />
          <rect x="14" y="72" width="34" height="8" rx="3" fill="#D97706" opacity="0.7" />
          <rect x="112" y="26" width="54" height="56" rx="4" fill="#F8F9FC" stroke={line} />
          <rect x="120" y="35" width="38" height="4" rx="2" fill={accent} />
          <rect x="120" y="46" width="38" height="4" rx="2" fill={line} />
          <rect x="120" y="57" width="38" height="4" rx="2" fill={line} />
          <rect x="120" y="68" width="38" height="4" rx="2" fill={line} />
        </>
      )}
      {kind === 'agenda' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="14" y={12 + i * 19} width="102" height="14" rx="3" fill="#F8F9FC" stroke={i === 0 ? accent : line} />
              <rect x="14" y={12 + i * 19} width="3" height="14" fill={i === 2 ? '#D97706' : accent} />
            </g>
          ))}
          <rect x="124" y="12" width="42" height="71" rx="4" fill="#F8F9FC" stroke={line} />
        </>
      )}
      {kind === 'diagram' && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={10 + i * 33} y={32} width="26" height="28" rx="3" fill={i === 1 ? '#EEF1FE' : '#FFFFFF'} stroke={i === 1 ? accent : line} />
              {i < 4 ? <line x1={36 + i * 33} y1="46" x2={43 + i * 33} y2="46" stroke={accent} strokeWidth="1.6" /> : null}
            </g>
          ))}
          <rect x="22" y="72" width="136" height="8" rx="3" fill="#FFF7E6" stroke="#FDE68A" />
        </>
      )}
      {kind === 'poll' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect x="14" y={14 + i * 18} width="76" height="13" rx="3" fill={i === 1 ? '#ECFDF5' : '#F8F9FC'} stroke={i === 1 ? '#059669' : line} />
          ))}
          {[42, 78, 32, 24].map((w, i) => (
            <rect key={i} x="100" y={17 + i * 18} width={w * 0.7} height="7" rx="2" fill={i === 1 ? '#059669' : accent} opacity={i === 1 ? 1 : 0.55} />
          ))}
        </>
      )}
      {kind === 'sequence' && (
        <>
          {[0, 1].map((col) => (
            <g key={col}>
              <rect x={12 + col * 82} y={10} width="74" height="74" rx="4" fill="#FFFFFF" stroke={col === 1 ? '#059669' : line} />
              {[0, 1, 2].map((l) => (
                <line key={l} x1={26 + col * 82 + l * 22} y1="26" x2={26 + col * 82 + l * 22} y2="74" stroke={line} strokeDasharray="2 2" />
              ))}
              {[32, 46, 62].map((y, idx) => (
                <line key={y} x1={26 + col * 82 + (idx % 2) * 22} y1={y} x2={26 + col * 82 + ((idx + 1) % 3) * 22} y2={y} stroke={idx === 1 ? '#D97706' : accent} strokeWidth="1.5" />
              ))}
            </g>
          ))}
        </>
      )}
      {kind === 'simulator' && (
        <>
          <rect x="12" y="12" width="38" height="72" rx="4" fill="#EEF1FE" stroke={accent} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <path d={`M ${58 + i * 38} 44 A 15 15 0 0 1 ${88 + i * 38} 44`} fill="none" stroke={i === 0 ? '#059669' : i === 1 ? '#D97706' : accent} strokeWidth="4" />
              <rect x={58 + i * 38} y="58" width="30" height="26" rx="3" fill="#F8F9FC" stroke={line} />
            </g>
          ))}
        </>
      )}
      {kind === 'timer' && (
        <>
          <circle cx="44" cy="48" r="28" fill="none" stroke="#EEF1FE" strokeWidth="7" />
          <circle cx="44" cy="48" r="28" fill="none" stroke="#D97706" strokeWidth="7" strokeDasharray="120 176" transform="rotate(-90 44 48)" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="88" y={18 + i * 22} width="76" height="16" rx="3" fill="#F8F9FC" stroke={line} />
          ))}
        </>
      )}
      {kind === 'cards' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={14 + (i % 2) * 78} y={12 + Math.floor(i / 2) * 38} width="72" height="32" rx="4" fill="#F8F9FC" stroke={line} />
              <rect x={20 + (i % 2) * 78} y={18 + Math.floor(i / 2) * 38} width="26" height="20" rx="2" fill="#FFF7E6" />
              <rect x={50 + (i % 2) * 78} y={18 + Math.floor(i / 2) * 38} width="26" height="20" rx="2" fill="#ECFDF5" />
            </g>
          ))}
        </>
      )}
      {kind === 'matrix' && (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={12 + i * 40} y="12" width="34" height="44" rx="4" fill="#F8F9FC" stroke={line} />
          ))}
          <rect x="12" y="64" width="154" height="20" rx="4" fill="#2A45D4" opacity="0.85" />
          <rect x="106" y="64" width="60" height="20" rx="4" fill="#059669" />
        </>
      )}
      {kind === 'checklist' && (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect x={12 + (i % 4) * 40} y={12 + Math.floor(i / 4) * 38} width="34" height="30" rx="4" fill="#F8F9FC" stroke={i < 2 ? '#059669' : line} />
              <rect x={17 + (i % 4) * 40} y={17 + Math.floor(i / 4) * 38} width="7" height="7" rx="1.5" fill={i < 2 ? '#059669' : line} />
            </g>
          ))}
        </>
      )}
      {kind === 'closing' && (
        <>
          <rect x="14" y="14" width="86" height="68" rx="4" fill="#F8F9FC" stroke={line} />
          <rect x="108" y="14" width="58" height="68" rx="4" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <rect x="116" y="54" width="42" height="14" rx="3" fill="#2A45D4" />
        </>
      )}
    </svg>
  );
}

export default function OverviewGrid({
  current,
  onSelect,
  onClose,
}: {
  current: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 no-print overlay-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={uiContent.overviewTitle}
    >
      <div className="bg-paper border border-rule rounded-lg shadow-overlay w-full max-w-5xl max-h-[92dvh] overflow-y-auto p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display font-bold text-[20px] sm:text-[22px] text-ink m-0">{uiContent.overviewTitle}</h2>
            <p className="text-[12.5px] text-muted m-0 mt-0.5">{uiContent.overviewSubtitle}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md border border-rule bg-card text-ink-soft hover:text-ink hover:border-rule-strong flex items-center justify-center shrink-0"
            aria-label={uiContent.close}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {slides.map((slide, index) => {
            const active = index === current;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? 'page' : undefined}
                className={`text-left rounded-lg border p-2.5 bg-card transition-all duration-150 ${
                  active
                    ? 'border-blueprint ring-2 ring-blueprint/15'
                    : 'border-rule hover:border-blueprint-line hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`font-mono text-[11.5px] font-semibold ${active ? 'text-blueprint' : 'text-muted'}`}>{slide.number}</span>
                  <span className="font-mono text-[9.5px] uppercase text-faint tracking-wider">{slide.kind}</span>
                </div>
                <div className="h-18.5 rounded-md border border-rule overflow-hidden">
                  <MiniThumb kind={slide.kind} active={active} />
                </div>
                <div className="text-[12.5px] font-semibold text-ink mt-2 leading-tight truncate">{slide.shortTitle}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
