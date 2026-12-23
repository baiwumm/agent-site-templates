import { useEffect, useRef } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { closingContent } from '../content';

function triggerDownload(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function LabPackModal({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const pack = closingContent.labPack;

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-60 bg-ink/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 no-print overlay-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={pack.modalTitle}
    >
      <div className="bg-card border border-rule rounded-lg shadow-overlay w-full max-w-2xl max-h-[88dvh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-rule flex items-center justify-between gap-4 sticky top-0 bg-card z-10">
          <div>
            <h2 className="font-display font-bold text-[19px] text-ink m-0">{pack.modalTitle}</h2>
            <p className="text-[12px] text-muted m-0 mt-0.5">{pack.modalHint}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-md border border-rule bg-paper text-muted hover:text-ink flex items-center justify-center shrink-0"
            aria-label={pack.closeLabel}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {pack.files.map((file) => (
            <div key={file.path} className="rounded-lg border border-rule bg-paper p-3.5 flex items-start gap-3">
              <span className="w-9 h-9 rounded-md bg-blueprint-soft text-blueprint flex items-center justify-center shrink-0">
                <FileText size={17} aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <code className="font-mono text-[12.5px] font-semibold text-ink break-all">{file.path}</code>
                <p className="text-[12.5px] text-muted leading-snug mt-1 mb-2.5">{file.desc}</p>
                <pre className="font-mono text-[11px] text-ink-soft bg-card border border-rule rounded p-2.5 overflow-x-auto whitespace-pre-wrap m-0 max-h-32">
                  {file.body}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => triggerDownload(file.path.split('/').pop() ?? 'lab.md', file.body)}
                className="h-8 px-2.5 rounded-md bg-card border border-rule text-blueprint hover:bg-blueprint-soft font-mono text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0"
                aria-label={`Download ${file.path}`}
              >
                <Download size={13} aria-hidden="true" />
                .md
              </button>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-rule bg-paper flex items-center justify-between gap-3 flex-wrap rounded-b-lg">
          <span className="font-mono text-[11px] text-muted">MIT-style workshop exercises · edit freely</span>
          <button
            type="button"
            onClick={() => triggerDownload('systemsguild-lab-starter-pack.md', pack.files.map((f) => f.body).join('\n\n---\n\n'))}
            className="h-10 px-4 rounded-lg bg-blueprint text-white hover:bg-blueprint-deep font-semibold text-[13px] inline-flex items-center gap-2"
          >
            <Download size={16} aria-hidden="true" />
            {pack.downloadAllLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
