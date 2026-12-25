import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, Clock3, Copy, Mail, X } from 'lucide-react';
import { content, type SessionTopic } from '../content';
import { playSound } from '../sound';

interface SessionDrawerProps {
  open: boolean;
  initialTopic: SessionTopic;
  onClose: () => void;
  onNotify: (message: string) => void;
}

function nextWeekday() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback.
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function SessionDrawer({ open, initialTopic, onClose, onNotify }: SessionDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<SessionTopic>(initialTopic);
  const [date, setDate] = useState(nextWeekday);
  const [time, setTime] = useState<string>(content.session.times[0]);
  const [note, setNote] = useState('');
  const [prepared, setPrepared] = useState<{ brief: string; mailto: string; copied: boolean } | null>(null);

  useEffect(() => {
    if (open) {
      setTopic(initialTopic);
      setPrepared(null);
    }
  }, [initialTopic, open]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;
    if (open) {
      previousFocus.current = document.activeElement as HTMLElement;
      panel.removeAttribute('inert');
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => closeRef.current?.focus(), 80);
    } else {
      panel.setAttribute('inert', '');
      document.body.style.overflow = '';
      if (previousFocus.current?.isConnected) previousFocus.current.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === 'Escape') {
        playSound('click');
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const composedBrief = useMemo(() => {
    const readableDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      .format(new Date(`${date}T12:00:00`));
    const lines = [
      content.session.emailIntro,
      '',
      content.session.emailBody.replace('{topic}', topic),
      '',
      `${content.session.emailName}: ${name}`,
      `${content.session.emailReply}: ${email}`,
      `${content.session.emailDate}: ${readableDate}`,
      `${content.session.emailTime}: ${time}`,
    ];
    if (note.trim()) lines.push('', `${content.session.emailContext}:`, note.trim());
    const subject = content.session.emailSubject.replace('{topic}', topic);
    const mailto = `mailto:${content.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    return { brief: lines.join('\n'), mailto };
  }, [date, email, name, note, time, topic]);

  const copyBrief = async () => {
    playSound('success');
    const ok = await writeClipboard(composedBrief.brief);
    setPrepared({ ...composedBrief, copied: ok });
    onNotify(ok ? content.notifications.briefCopied : content.notifications.briefCopyError);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void copyBrief();
  };

  return (
    <div className={`screen-only fixed inset-0 z-70 ${open ? 'pointer-events-auto' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-ink/40 backdrop-blur-[3px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-drawer-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-110 flex-col border-l border-stone bg-canvas shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-start justify-between border-b border-stone px-6 py-5 sm:px-7">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-moss">{content.session.eyebrow}</p>
            <h2 id="session-drawer-title" className="mt-2 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] text-ink">
              {content.session.title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            aria-label={content.session.close}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-stone bg-white text-ink/60 transition hover:rotate-90 hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7">
            <p className="text-[12px] leading-relaxed text-ink/65">{content.session.description}</p>
            <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
              <label className="form-label">
                <span>{content.session.nameLabel}</span>
                <input
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setPrepared(null);
                  }}
                  placeholder={content.session.namePlaceholder}
                  className="form-input"
                />
              </label>
              <label className="form-label">
                <span>{content.session.emailLabel}</span>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setPrepared(null);
                  }}
                  placeholder={content.session.emailPlaceholder}
                  className="form-input"
                />
              </label>
            </div>
            <label className="form-label">
              <span>{content.session.topicLabel}</span>
              <select
                value={topic}
                onChange={(event) => {
                  setTopic(event.target.value as SessionTopic);
                  setPrepared(null);
                  playSound('tick');
                }}
                className="form-input"
              >
                {content.session.topics.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="form-label">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={12} />
                  {content.session.dateLabel}
                </span>
                <input
                  required
                  type="date"
                  min={nextWeekday()}
                  value={date}
                  onChange={(event) => {
                    setDate(event.target.value);
                    setPrepared(null);
                  }}
                  className="form-input px-2.5 text-[11px]"
                />
              </label>
              <label className="form-label">
                <span className="flex items-center gap-1.5">
                  <Clock3 size={12} />
                  {content.session.timeLabel}
                </span>
                <select
                  value={time}
                  onChange={(event) => {
                    setTime(event.target.value);
                    setPrepared(null);
                  }}
                  className="form-input"
                >
                  {content.session.times.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-label">
              <span>{content.session.noteLabel}</span>
              <textarea
                rows={4}
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  setPrepared(null);
                }}
                placeholder={content.session.notePlaceholder}
                className="form-input resize-none leading-relaxed"
              />
            </label>

            {prepared ? (
              <div className="rounded-xl border border-moss/30 bg-moss/6 p-3.5" role="status">
                <p className="flex items-center gap-1.5 font-display text-[11px] font-bold text-moss">
                  <Check size={13} />
                  {prepared.copied ? content.session.copiedTitle : content.notifications.briefCopyError}
                </p>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink/70">
                  {content.session.copiedBody.replace('{email}', content.profile.email)}
                </p>
                <pre className="mt-2.5 max-h-40 overflow-auto rounded-lg border border-stone bg-white p-2.5 font-mono text-[9.5px] leading-relaxed whitespace-pre-wrap text-ink/80">
                  {prepared.brief}
                </pre>
                <a href={prepared.mailto} className="btn-secondary mt-3 w-full justify-center">
                  <Mail size={13} />
                  {content.session.openEmailApp}
                </a>
              </div>
            ) : (
              <div className="flex gap-2.5 rounded-xl border border-moss/15 bg-moss/5 p-3 text-[10px] leading-relaxed text-ink/65">
                <Copy size={14} className="mt-0.5 shrink-0 text-moss" />
                <p>{content.session.disclaimer}</p>
              </div>
            )}
          </div>
          <div className="border-t border-stone bg-white px-6 py-4 sm:px-7">
            <button type="submit" className="btn-primary w-full justify-center py-3.5 font-body text-[12px]">
              <Copy size={14} />
              {prepared ? 'Copy brief again' : content.session.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
