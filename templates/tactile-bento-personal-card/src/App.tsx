import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Copy,
  Download,
  GitBranch,
  Globe,
  Mail,
  MapPin,
  Printer,
  Sparkles,
  Star,
  AtSign,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { content, type ChatTopic } from './content';
import { downloadVCard } from './vcard';
import { isSoundEnabled, playSound, setSoundEnabled } from './sound';
import Portrait from './components/Portrait';
import CityMap from './components/CityMap';
import { ChromaGridWidget, PulseTimerWidget } from './components/ProjectWidgets';
import SkillPlayground from './components/SkillPlayground';
import ChatDrawer from './components/ChatDrawer';
import PrintSheet from './components/PrintSheet';

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: content.profile.timezone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const zoneFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: content.profile.timezone,
  timeZoneName: 'short',
});

const dateTimeFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: content.profile.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function localTime(date: Date) {
  return timeFormatter.format(date);
}

function localDateTime(date: Date) {
  return dateTimeFormatter.format(date).replace(' ', 'T');
}

function localZone(date: Date) {
  return zoneFormatter.formatToParts(date).find((part) => part.type === 'timeZoneName')?.value ?? content.profile.timezoneLabel;
}

const socialIcons = {
  github: GitBranch,
  twitter: AtSign,
  portfolio: Globe,
  email: Mail,
};

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatTopic, setChatTopic] = useState<ChatTopic>(content.chat.topics[0]);
  const [toast, setToast] = useState<{ id: number; message: string; tone: 'emerald' | 'cobalt' } | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  const notify = useCallback((message: string, tone: 'emerald' | 'cobalt' = 'emerald') => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    if (!next) playSound('click');
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playSound('success');
    notify(next ? content.notifications.audioOn : content.notifications.audioOff, 'cobalt');
  };

  const copyEmail = async () => {
    playSound('click');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content.profile.email);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = content.profile.email;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('Copy unavailable');
      }
      notify(content.hero.copied);
    } catch {
      notify(content.notifications.copyError, 'cobalt');
    }
  };

  const saveContact = () => {
    downloadVCard({
      name: content.profile.name,
      role: content.profile.role,
      email: content.profile.email,
      website: content.profile.website,
      city: content.profile.location,
      handle: content.profile.handle,
    });
    playSound('success');
    notify(content.notifications.vcard);
  };

  const printBio = () => {
    playSound('click');
    notify(content.notifications.print, 'cobalt');
    window.print();
  };

  const openChat = (topic: ChatTopic = content.chat.topics[0]) => {
    setChatTopic(topic);
    setChatOpen(true);
    playSound('click');
  };

  const closeChat = useCallback(() => setChatOpen(false), []);
  const [hours, minutes, seconds] = localTime(now).split(':');

  return (
    <>
      <div className="screen-only min-h-screen bg-canvas font-body text-ink">
        <div className="paper-grain pointer-events-none fixed inset-0 z-0" />
        <div className="relative z-10 mx-auto w-full max-w-bento px-4 sm:px-6 xl:px-0" id="top">
          <header className="flex h-14 items-center justify-between gap-3 py-1">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <a href="#top" className="shrink-0 font-mono text-[12px] font-medium tracking-[-0.04em] text-ink transition hover:text-cobalt sm:text-[13px]">
                {content.profile.handle}
              </a>
              <div className="flex items-center gap-1.5 rounded-full border border-emerald/20 bg-emerald/[0.07] px-2 py-1.5 sm:px-2.5" title={content.profile.availability}>
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-50" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald" />
                </span>
                <span className="hidden font-display text-[9px] font-bold text-emerald-700 md:inline">{content.profile.availability}</span>
              </div>
            </div>
              <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label={content.accessibility.profileUtilities}>
              <button type="button" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? content.topbar.soundReady : content.topbar.soundMuted} title={soundOn ? content.topbar.soundReady : content.topbar.soundMuted} className={`utility-button ${soundOn ? 'border-cobalt/20 bg-cobalt/5 text-cobalt' : 'text-ink/60'}`}>
                {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span className="hidden lg:inline">{soundOn ? content.topbar.soundReady : content.topbar.soundMuted}</span>
              </button>
              <button type="button" onClick={printBio} aria-label={content.topbar.print} title={content.topbar.print} className="utility-button text-ink/60">
                <Printer size={14} /><span className="hidden sm:inline">{content.topbar.print}</span>
              </button>
              <button type="button" onClick={saveContact} aria-label={content.topbar.save} title={content.topbar.save} className="inline-flex h-9 items-center gap-1.5 rounded-control bg-cobalt px-2.5 font-display text-[10px] font-bold text-white shadow-[0_2px_0_#1749b5] transition hover:-translate-y-0.5 hover:bg-[#1d55d1] active:translate-y-0 active:scale-[0.98] sm:px-3.5">
                <Download size={14} /><span className="hidden min-[420px]:inline">{content.topbar.save}</span>
              </button>
            </nav>
          </header>

          <main className="space-y-4 pb-4 pt-1 sm:space-y-5 sm:pb-5">
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 sm:gap-5" aria-label={content.accessibility.introduction}>
              <article className="bento-tile p-5 sm:p-6 md:col-span-2 lg:col-span-7">
                <div className="flex h-full flex-col">
                  <div className="grid flex-1 grid-cols-1 items-center gap-5 min-[420px]:grid-cols-[128px_1fr] sm:grid-cols-[168px_1fr] lg:grid-cols-[184px_1fr]">
                    <div className="relative mx-auto w-full max-w-[210px] min-[420px]:max-w-none">
                      <div className="portrait-frame relative overflow-hidden rounded-[18px] border border-[#E2D5C3] bg-[#F4E7D4]">
                        <Portrait />
                      </div>
                      <div className="absolute -bottom-3 -right-2 rotate-[-4deg] rounded-lg border border-ink/10 bg-tangerine px-2.5 py-1.5 font-mono text-[7px] font-medium uppercase tracking-wider text-ink shadow-button sm:-right-3">
                        {content.hero.sticker}
                      </div>
                      <svg className="absolute -right-2 -top-3 h-7 w-7 text-cobalt" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <path d="M16 3v26M3 16h26M7 7l18 18M25 7 7 25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </div>
                    <div className="min-w-0 text-center min-[420px]:text-left">
                      <div className="mb-2.5 flex items-center justify-center gap-2 min-[420px]:justify-start">
                        <span className="h-px w-4 bg-tangerine" />
                        <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink/60">{content.hero.eyebrow}</p>
                      </div>
                      <h1 className="font-display text-[34px] font-extrabold leading-[1.03] tracking-[-0.055em] text-ink sm:text-[40px] lg:text-[42px]">{content.profile.name}</h1>
                      <p className="mt-2 font-display text-[13px] font-bold leading-snug text-cobalt sm:text-[14px]">{content.profile.role}</p>
                      <p className="mx-auto mt-3 max-w-[355px] text-[12px] leading-[1.65] text-ink/60 min-[420px]:mx-0">{content.hero.manifesto}</p>
                      <div className="mt-5 flex flex-wrap justify-center gap-2 min-[420px]:justify-start">
                        <button type="button" onClick={() => openChat()} className="btn-primary">
                          <CalendarDays size={14} />{content.hero.primaryAction}<ArrowUpRight size={13} />
                        </button>
                        <button type="button" onClick={copyEmail} className="btn-secondary">
                          <Copy size={13} />{content.hero.copyAction}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-3 border-t border-stone pt-4">
                    {content.hero.stats.map((stat, index) => (
                      <div key={stat.label} className={`px-2 first:pl-0 ${index > 0 ? 'border-l border-stone' : ''}`}>
                        <p className="font-display text-[18px] font-extrabold tracking-[-0.04em] text-ink">{stat.value}</p>
                        <p className="mt-0.5 text-[8px] leading-snug text-ink/60 sm:text-[9px]">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="bento-tile border-ink bg-ink p-5 text-white shadow-[0_12px_35px_rgba(20,22,27,.13)] sm:p-6 md:col-span-2 lg:col-span-5">
                <div className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-white/60">
                        <MapPin size={12} className="text-tangerine" />
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em]">{content.map.eyebrow}</p>
                      </div>
                      <p className="mt-2 font-display text-[13px] font-bold text-white/85">{content.profile.location} <span className="text-white/60">·</span> <span className="font-mono text-[11px] font-normal text-white/55">{localZone(now)}</span></p>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1.5">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
                      <span className="font-display text-[8px] font-bold text-white/60">{content.map.status}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <time className="font-mono text-[35px] font-medium leading-none tracking-[-0.075em] text-white sm:text-[39px]" dateTime={localDateTime(now)} aria-label={`${localTime(now)} ${localZone(now)}`}>
                      {hours}<span className="clock-colon">:</span>{minutes}<span className="clock-colon">:</span><span className="text-white/65">{seconds}</span>
                    </time>
                    <span className="mb-0.5 hidden rounded-full bg-white/[0.06] px-2.5 py-1.5 font-mono text-[8px] text-white/60 min-[420px]:inline">{content.map.mood}</span>
                  </div>
                  <div className="relative mt-4 min-h-[205px] flex-1 overflow-hidden rounded-control border border-white/10 bg-[#1B1E25]">
                    <CityMap />
                  </div>
                  <p className="mt-3 font-mono text-[8px] tracking-wide text-white/60">{content.map.footer}</p>
                </div>
              </article>
            </section>

            <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12 sm:gap-5" aria-label={content.accessibility.projects}>
              <article className="bento-tile flex flex-col p-5 md:col-span-1 lg:col-span-4">
                <ProjectHeading number={content.projects.chroma.number} category={content.projects.chroma.category} title={content.projects.chroma.title} subtitle={content.projects.chroma.subtitle} metric={content.projects.chroma.metric} metricIcon="star" />
                <p className="mt-3 text-[11px] leading-relaxed text-ink/60">{content.projects.chroma.description}</p>
                <ChromaGridWidget />
              </article>

              <article className="bento-tile flex flex-col p-5 md:col-span-1 lg:col-span-4">
                <ProjectHeading number={content.projects.pulse.number} category={content.projects.pulse.category} title={content.projects.pulse.title} subtitle={content.projects.pulse.subtitle} metric={content.projects.pulse.metric} metricIcon="users" />
                <p className="mt-3 text-[11px] leading-relaxed text-ink/60">{content.projects.pulse.description}</p>
                <PulseTimerWidget />
              </article>

              <article className="bento-tile flex flex-col p-5 md:col-span-2 lg:col-span-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <BriefcaseBusiness size={13} className="text-tangerine" />
                      <p className="section-kicker">{content.career.eyebrow}</p>
                    </div>
                    <h2 className="tile-title mt-2">{content.career.title}</h2>
                  </div>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-[#FFF1E8] text-tangerine"><Sparkles size={15} /></span>
                </div>
                <div className="mt-6 flex-1">
                  {content.career.roles.map((item, index) => (
                    <div key={item.years} className="group relative grid grid-cols-[64px_1fr] gap-3 pb-5 last:pb-0">
                      {index < content.career.roles.length - 1 && <span className="absolute bottom-0 left-[72px] top-5 w-px bg-stone" />}
                      <span className="pt-0.5 font-mono text-[8px] font-medium tracking-[-0.04em] text-ink/60">{item.years}</span>
                      <span className={`absolute left-[69px] top-1.5 h-[7px] w-[7px] rounded-full border-2 border-white ring-1 ring-stone ${index === 0 ? 'bg-cobalt' : 'bg-[#C8C3B8]'}`} />
                      <div className="pl-3">
                        <h3 className="font-display text-[11px] font-bold leading-snug text-ink transition group-hover:text-cobalt">{item.role}</h3>
                        <p className="mt-1 text-[9px] leading-snug text-ink/60">{item.company}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center gap-2 border-t border-stone pt-4 text-[9px] text-ink/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-tangerine" />{content.career.footer}
                </div>
              </article>
            </section>

            <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12 sm:gap-5" aria-label={content.accessibility.skills}>
              <article className="bento-tile p-5 sm:p-6 md:col-span-2 lg:col-span-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="section-kicker">{content.skills.eyebrow}</p>
                    <h2 className="tile-title mt-2">{content.skills.title}</h2>
                  </div>
                  <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-cobalt">{content.skills.subtitle}</p>
                </div>
                <SkillPlayground />
              </article>

              <article className="bento-tile border-cobalt bg-cobalt p-5 text-white shadow-[0_12px_32px_rgba(37,99,235,.16)] sm:p-6 md:col-span-2 lg:col-span-6">
                <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-4 -top-8 h-32 w-32 rounded-full border border-white/10" />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-white">{content.social.eyebrow}</p>
                    <h2 className="mt-2 font-display text-[25px] font-extrabold tracking-[-0.045em]">{content.social.title}</h2>
                  </div>
                  <span className="rotate-3 rounded-lg bg-tangerine px-2.5 py-2 font-display text-[8px] font-extrabold uppercase tracking-wide text-ink shadow-[0_3px_0_#c74f06]">{content.social.sticker}</span>
                </div>
                <p className="relative mt-3 max-w-[390px] text-[11px] leading-relaxed text-white">{content.social.description}</p>

                <div className="relative mt-5 grid grid-cols-2 gap-2">
                  {content.social.links.map((link) => {
                    const Icon = socialIcons[link.icon];
                    const external = !link.url.startsWith('mailto:');
                    return (
                      <a key={link.name} href={link.url} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} onClick={() => playSound('tick')} className="group flex min-w-0 items-center gap-2.5 rounded-control border border-white/15 bg-black/10 p-2.5 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-black/20">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-white/10 text-white"><Icon size={14} /></span>
                        <span className="min-w-0">
                          <span className="block truncate font-display text-[9px] font-bold">{link.name}</span>
                          <span className="mt-0.5 block truncate font-mono text-[7px] text-white">{link.handle}</span>
                        </span>
                        <ArrowUpRight size={11} className="ml-auto shrink-0 text-white/95 transition group-hover:text-white" />
                      </a>
                    );
                  })}
                </div>

                <div className="relative mt-5 rounded-control bg-white p-3.5 text-ink">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-display text-[10px] font-extrabold">{content.social.quickTitle}</p>
                    <p className="hidden text-[8px] text-ink/60 sm:block">{content.social.quickHint}</p>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
                    {content.social.topics.map((topic) => (
                      <button key={topic.name} type="button" onClick={() => openChat(topic.name)} className="group rounded-[9px] border border-stone bg-canvas px-2.5 py-2.5 text-left transition hover:-translate-y-0.5 hover:border-tangerine/40 hover:bg-[#FFF7F1] active:scale-[0.98]">
                        <span className="flex items-center justify-between gap-1 font-display text-[9px] font-bold text-ink">{topic.name}<ArrowUpRight size={10} className="shrink-0 text-tangerine" /></span>
                        <span className="mt-1 block text-[7px] leading-snug text-ink/60">{topic.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            </section>
          </main>

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-stone py-5 text-center sm:flex-row sm:text-left">
            <p className="text-[9px] leading-relaxed text-ink/60">{content.footer.copyright}</p>
            <div className="flex items-center gap-4">
              <a href={content.footer.creditUrl} target="_blank" rel="noreferrer" className="text-[8px] text-ink/60 transition hover:text-cobalt">{content.footer.credit}</a>
              <a href="#top" onClick={() => playSound('tick')} className="flex items-center gap-1.5 font-display text-[9px] font-bold text-ink/60 transition hover:text-cobalt">{content.footer.backToTop}<ArrowUp size={12} /></a>
            </div>
          </footer>
        </div>

        <div className={`fixed bottom-5 left-1/2 z-[90] w-max max-w-[calc(100vw-32px)] -translate-x-1/2 transition-all duration-300 ${toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`} role="status" aria-live="polite">
          <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-ink px-4 py-3 text-white shadow-2xl">
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${toast?.tone === 'cobalt' ? 'bg-cobalt' : 'bg-emerald'}`}><Check size={12} strokeWidth={3} /></span>
            <span className="text-[11px] font-medium">{toast?.message}</span>
          </div>
        </div>

        <ChatDrawer open={chatOpen} initialTopic={chatTopic} onClose={closeChat} onNotify={(message) => notify(message, 'cobalt')} />
      </div>
      <PrintSheet />
    </>
  );
}

interface ProjectHeadingProps {
  number: string;
  category: string;
  title: string;
  subtitle: string;
  metric: string;
  metricIcon: 'star' | 'users';
}

function ProjectHeading({ number, category, title, subtitle, metric, metricIcon }: ProjectHeadingProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[8px] text-[#C2410C]">{number}</span>
          <span className="h-2.5 w-px bg-stone" />
          <p className="section-kicker">{category}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full border border-stone bg-canvas px-2 py-1 font-mono text-[7px] text-ink/60">
          {metricIcon === 'star' ? <Star size={9} className="fill-tangerine text-tangerine" /> : <Users size={9} className="text-cobalt" />}{metric}
        </span>
      </div>
      <h2 className="mt-3 font-display text-[23px] font-extrabold leading-none tracking-[-0.045em] text-ink">{title}</h2>
      <p className="mt-1.5 font-display text-[10px] font-bold text-cobalt">{subtitle}</p>
    </div>
  );
}
