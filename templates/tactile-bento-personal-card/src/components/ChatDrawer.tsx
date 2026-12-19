import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock3, Mail, X } from 'lucide-react';
import { content, type ChatTopic } from '../content';
import { playSound } from '../sound';

interface ChatDrawerProps {
  open: boolean;
  initialTopic: ChatTopic;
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

export default function ChatDrawer({ open, initialTopic, onClose, onNotify }: ChatDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ChatTopic>(initialTopic);
  const [date, setDate] = useState(nextWeekday);
  const [time, setTime] = useState<(typeof content.chat.times)[number]>(content.chat.times[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) setTopic(initialTopic);
  }, [initialTopic, open]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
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
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]'))
        .filter((element) => element.offsetParent !== null);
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

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const readableDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      .format(new Date(`${date}T12:00:00`));
    const lines = [
      content.chat.emailIntro,
      '',
      content.chat.emailBody.replace('{topic}', topic),
      '',
      `${content.chat.emailName}: ${name}`,
      `${content.chat.emailReply}: ${email}`,
      `${content.chat.emailDate}: ${readableDate}`,
      `${content.chat.emailTime}: ${time}`,
    ];
    if (note.trim()) lines.push('', `${content.chat.emailContext}:`, note.trim());
    const subject = content.chat.emailSubject.replace('{topic}', topic);
    const mailto = `mailto:${content.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
    playSound('success');
    onNotify(content.chat.opening);
    window.location.href = mailto;
    window.setTimeout(onClose, 350);
  };

  return (
    <div className={`screen-only fixed inset-0 z-[70] ${open ? 'pointer-events-auto' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-ink/35 backdrop-blur-[3px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-stone bg-canvas shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex items-start justify-between border-b border-stone px-6 py-5 sm:px-7">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-cobalt">{content.chat.eyebrow}</p>
            <h2 id="chat-title" className="mt-2 font-display text-[26px] font-extrabold leading-tight tracking-[-0.04em] text-ink">{content.chat.title}</h2>
          </div>
          <button ref={closeRef} type="button" onClick={() => { playSound('click'); onClose(); }} aria-label={content.chat.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-stone bg-white text-ink/60 transition hover:rotate-90 hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7">
            <p className="text-[12px] leading-relaxed text-ink/60">{content.chat.description}</p>
            <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
              <label className="form-label">
                <span>{content.chat.nameLabel}</span>
                <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder={content.chat.namePlaceholder} className="form-input" />
              </label>
              <label className="form-label">
                <span>{content.chat.emailLabel}</span>
                <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={content.chat.emailPlaceholder} className="form-input" />
              </label>
            </div>
            <label className="form-label">
              <span>{content.chat.topicLabel}</span>
              <select value={topic} onChange={(event) => { setTopic(event.target.value as ChatTopic); playSound('tick'); }} className="form-input">
                {content.chat.topics.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="form-label">
                <span className="flex items-center gap-1.5"><CalendarDays size={12} />{content.chat.dateLabel}</span>
                <input required type="date" min={nextWeekday()} value={date} onChange={(event) => setDate(event.target.value)} className="form-input px-2.5 text-[11px]" />
              </label>
              <label className="form-label">
                <span className="flex items-center gap-1.5"><Clock3 size={12} />{content.chat.timeLabel}</span>
                <select value={time} onChange={(event) => setTime(event.target.value as typeof time)} className="form-input">
                  {content.chat.times.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <label className="form-label">
              <span>{content.chat.noteLabel}</span>
              <textarea rows={4} value={note} onChange={(event) => setNote(event.target.value)} placeholder={content.chat.notePlaceholder} className="form-input resize-none leading-relaxed" />
            </label>
            <div className="flex gap-2.5 rounded-control border border-cobalt/10 bg-cobalt/5 p-3 text-[10px] leading-relaxed text-ink/60">
              <Mail size={15} className="mt-0.5 shrink-0 text-cobalt" />
              <p>{content.chat.disclaimer}</p>
            </div>
          </div>
          <div className="border-t border-stone bg-white px-6 py-4 sm:px-7">
            <button type="submit" className="btn-primary w-full justify-center py-3.5">
              {content.chat.submit}<ArrowUpRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
