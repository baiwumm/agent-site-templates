import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Disc3,
  Download,
  Globe,
  Leaf,
  Mail,
  NotebookPen,
  Printer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { content, type SessionTopic } from './content';
import { downloadVCard } from './vcard';
import { isSoundEnabled, playSound, setSoundEnabled } from './sound';
import Portrait from './components/Portrait';
import SoundscapeDeck from './components/SoundscapeDeck';
import ExpeditionPresets from './components/ExpeditionPresets';
import FieldLogCard from './components/FieldLogCard';
import SkillPlayground from './components/SkillPlayground';
import SessionDrawer from './components/SessionDrawer';
import PrintSheet from './components/PrintSheet';

const zoneFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: content.profile.timezone,
  timeZoneName: 'short',
});

const socialIcons = {
  archive: Disc3,
  journal: NotebookPen,
  portfolio: Globe,
  email: Mail,
};

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sessionTopic, setSessionTopic] = useState<SessionTopic>(content.session.topics[0]);
  const [toast, setToast] = useState<{ id: number; message: string; tone: 'moss' | 'ochre' } | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const notify = useCallback((message: string, tone: 'moss' | 'ochre' = 'moss') => {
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
    notify(next ? content.notifications.audioOn : content.notifications.audioOff, 'ochre');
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
      notify(content.notifications.copyError, 'ochre');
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
    notify(content.notifications.print, 'ochre');
    window.print();
  };

  const openSession = (topic: SessionTopic = content.session.topics[0]) => {
    setSessionTopic(topic);
    setDrawerOpen(true);
    playSound('click');
  };

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const zoneName =
    zoneFormatter.formatToParts(now).find((part) => part.type === 'timeZoneName')?.value ??
    content.profile.timezoneLabel;

  return (
    <>
      <div className="screen-only min-h-screen bg-canvas font-body text-ink">
        <div className="topo-bg pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto w-full max-w-bento px-3.5 sm:px-6 xl:px-0" id="top">
          {/* Field notebook utility bar */}
          <header className="flex min-h-14 items-center justify-between gap-3 py-2">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <a href="#top" className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11.5px] font-semibold tracking-[-0.03em] text-ink transition hover:text-moss">
                <Compass size={15} className="text-moss" />
                {content.profile.handle}
              </a>
              <div className="hidden items-center gap-1.5 rounded-md border border-moss/20 bg-moss/8 px-2 py-1 sm:flex" title={content.profile.availability}>
                <span className="size-1.5 shrink-0 rounded-full bg-moss" />
                <span className="font-mono text-[8.5px] font-medium text-moss">{content.profile.availability}</span>
              </div>
            </div>
            <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2" aria-label={content.accessibility.profileUtilities}>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? content.topbar.soundReady : content.topbar.soundMuted}
                title={soundOn ? content.topbar.soundReady : content.topbar.soundMuted}
                className={`utility-button ${soundOn ? 'border-moss/30 bg-moss/8 text-moss' : 'text-ink/60'}`}
              >
                {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span className="hidden lg:inline">{soundOn ? content.topbar.soundReady : content.topbar.soundMuted}</span>
              </button>
              <button type="button" onClick={printBio} aria-label={content.topbar.print} title={content.topbar.print} className="utility-button text-ink/70">
                <Printer size={14} />
                <span className="hidden sm:inline">{content.topbar.print}</span>
              </button>
              <button
                type="button"
                onClick={saveContact}
                aria-label={content.topbar.save}
                title={content.topbar.save}
                className="inline-flex h-9 items-center gap-1.5 rounded-control bg-moss px-2.5 font-body text-[11px] font-bold text-white shadow-[0_2px_0_#243d2b] transition hover:-translate-y-0.5 hover:bg-moss-dark active:translate-y-0 active:scale-98 sm:px-3"
              >
                <Download size={13} />
                <span className="hidden min-[420px]:inline">{content.topbar.saveShort}</span>
              </button>
            </nav>
          </header>

          <main className="space-y-4 pb-4 pt-1 sm:space-y-4 sm:pb-5">
            {/* Row 1: field identity card + signature soundscape mixer */}
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-12" aria-label={content.accessibility.introduction}>
              <article className="bento-tile field-tape p-5 md:col-span-1 lg:col-span-5">
                <div className="flex h-full flex-col">
                  <div className="grid flex-1 grid-cols-1 items-center gap-4 min-[420px]:grid-cols-[132px_1fr]">
                    <div className="relative mx-auto w-full max-w-44 min-[420px]:max-w-none">
                      <div className="portrait-frame relative overflow-hidden rounded-xl border border-[#BFC9B2] bg-[#DCE3D0]">
                        <Portrait />
                      </div>
                      <div className="absolute -right-2 -bottom-2.5 -rotate-5 rounded-md border border-ink/15 bg-ochre px-2 py-1 font-mono text-[7.5px] font-bold tracking-wider text-white shadow-[0_2px_0_rgba(32,42,34,0.2)]">
                        {content.hero.sticker}
                      </div>
                    </div>
                    <div className="min-w-0 text-center min-[420px]:text-left">
                      <p className="font-mono text-[8.5px] tracking-[0.12em] text-moss uppercase">{content.hero.eyebrow}</p>
                      <h1 className="mt-1.5 font-display text-[34px] leading-[1.05] font-bold tracking-[-0.03em] text-ink sm:text-[38px]">
                        {content.profile.name}
                      </h1>
                      <p className="mt-1.5 font-body text-[11.5px] font-semibold text-moss">{content.profile.role}</p>
                      <p className="mx-auto mt-2.5 max-w-90 text-[11px] leading-[1.62] text-ink/65 min-[420px]:mx-0">
                        {content.hero.manifesto}
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2 min-[420px]:justify-start">
                        <button type="button" onClick={() => openSession()} className="btn-primary font-body text-[11px]">
                          {content.hero.primaryAction}
                          <ArrowUpRight size={13} />
                        </button>
                        <button type="button" onClick={copyEmail} className="btn-secondary font-body text-[11px]">
                          <Copy size={12} />
                          {content.hero.copyAction}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-3 border-t border-stone pt-3.5">
                    {content.hero.stats.map((stat, index) => (
                      <div key={stat.label} className={`px-2 first:pl-0 ${index > 0 ? 'border-l border-stone' : ''}`}>
                        <p className="font-mono text-[13px] font-bold tracking-[-0.03em] text-ink">{stat.value}</p>
                        <p className="mt-0.5 text-[8.5px] leading-snug text-ink/55">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="bento-tile border-[#152018] bg-[#1E2B22] p-4 text-white shadow-[0_10px_28px_rgba(20,32,23,0.16)] sm:p-5 md:col-span-1 lg:col-span-7">
                <SoundscapeDeck now={now} />
              </article>
            </section>

            {/* Row 2: habitat presets + field tape log + field resume */}
            <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12" aria-label={content.accessibility.projects}>
              <article className="bento-tile flex flex-col p-4.5 lg:col-span-4">
                <div className="flex items-center gap-1.5 text-moss">
                  <Compass size={12} />
                  <p className="section-kicker text-moss">{content.presets.eyebrow}</p>
                </div>
                <h2 className="tile-title mt-1.5 font-display text-[21px] font-bold tracking-[-0.025em]">{content.presets.title}</h2>
                <ExpeditionPresets />
              </article>

              <article className="bento-tile flex flex-col p-4.5 lg:col-span-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="section-kicker text-moss">{content.logs.eyebrow}</p>
                    <h2 className="tile-title mt-1.5 font-display text-[21px] font-bold tracking-[-0.025em]">{content.logs.title}</h2>
                  </div>
                  <span className="rounded-md border border-stone bg-canvas px-2 py-1 font-mono text-[8px] text-ink/55">
                    {zoneName}
                  </span>
                </div>
                <FieldLogCard />
              </article>

              <article className="bento-tile flex flex-col p-4.5 md:col-span-2 lg:col-span-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="section-kicker text-moss">{content.career.eyebrow}</p>
                    <h2 className="tile-title mt-1.5 font-display text-[21px] font-bold tracking-[-0.025em]">{content.career.title}</h2>
                  </div>
                  <span className="grid size-9 place-items-center rounded-lg bg-ochre/12 text-ochre">
                    <Leaf size={16} />
                  </span>
                </div>
                <div className="mt-5 flex-1 space-y-3.5">
                  {content.career.roles.map((item, index) => (
                    <div key={item.years} className="relative grid grid-cols-[64px_1fr] gap-2.5 border-l-2 border-stone pl-3">
                      <span className="absolute -left-1.5 top-1 size-2.5 rounded-full border-2 border-porcelain bg-moss/40" style={index === 0 ? { backgroundColor: '#3B5D43' } : undefined} />
                      <span className="font-mono text-[8.5px] font-medium text-ink/55">{item.years}</span>
                      <div>
                        <h3 className="font-display text-[12.5px] leading-snug font-bold text-ink">{item.role}</h3>
                        <p className="mt-0.5 text-[10px] text-ink/55">{item.company}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-dashed border-stone pt-3 text-[9.5px] text-ink/55">
                  <span className="size-1.5 rounded-full bg-ochre" />
                  {content.career.footer}
                </div>
              </article>
            </section>

            {/* Row 3: field kit tags + licensing contact */}
            <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12" aria-label={content.accessibility.skills}>
              <article className="bento-tile p-5 sm:p-5 md:col-span-2 lg:col-span-7">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="section-kicker text-moss">{content.skills.eyebrow}</p>
                    <h2 className="tile-title mt-1.5 font-display text-[22px] font-bold tracking-[-0.025em]">{content.skills.title}</h2>
                  </div>
                  <p className="font-mono text-[8.5px] text-moss uppercase">{content.skills.subtitle}</p>
                </div>
                <SkillPlayground />
              </article>

              <article className="bento-tile border-moss-dark bg-moss p-5 text-white shadow-[0_10px_28px_rgba(43,71,51,0.2)] md:col-span-2 lg:col-span-5">
                <div className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full border border-white/10" />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/80">{content.social.eyebrow}</p>
                    <h2 className="mt-1.5 font-display text-[25px] font-bold tracking-[-0.03em]">{content.social.title}</h2>
                  </div>
                  <span className="rotate-3 rounded-md bg-[#E6B35A] px-2 py-1.5 font-mono text-[8px] font-bold text-ink shadow-[0_2px_0_#9c6d22]">
                    {content.social.sticker}
                  </span>
                </div>
                <p className="relative mt-2.5 text-[11px] leading-relaxed text-white/88">{content.social.description}</p>

                <div className="relative mt-4 grid grid-cols-2 gap-2">
                  {content.social.links.map((link) => {
                    const Icon = socialIcons[link.icon];
                    const external = !link.url.startsWith('mailto:');
                    return (
                      <a
                        key={link.name}
                        href={link.url}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noreferrer' : undefined}
                        onClick={() => playSound('tick')}
                        className="group flex min-w-0 items-center gap-2 rounded-lg border border-white/15 bg-black/12 p-2.5 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-black/20"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-white/12 text-white">
                          <Icon size={13} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-body text-[10.5px] font-semibold">{link.name}</span>
                          <span className="mt-0.5 block truncate font-mono text-[8px] text-white/75">{link.handle}</span>
                        </span>
                      </a>
                    );
                  })}
                </div>

                <div className="relative mt-4 rounded-xl bg-porcelain p-3 text-ink">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-[12px] font-bold">{content.social.quickTitle}</p>
                    <p className="hidden text-[8.5px] text-ink/55 sm:block">{content.social.quickHint}</p>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-3">
                    {content.social.topics.map((topic) => (
                      <button
                        key={topic.name}
                        type="button"
                        onClick={() => openSession(topic.name)}
                        className="group rounded-lg border border-stone bg-canvas/80 px-2.5 py-2 text-left transition hover:-translate-y-0.5 hover:border-moss/45 hover:bg-[#EEF1E6] active:scale-98"
                      >
                        <span className="flex items-center justify-between gap-1 font-body text-[10px] font-bold text-ink">
                          {topic.name}
                          <ArrowUpRight size={10} className="shrink-0 text-ochre" />
                        </span>
                        <span className="mt-1 block text-[8px] leading-snug text-ink/55">{topic.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            </section>
          </main>

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-stone py-4 text-center sm:flex-row sm:text-left">
            <p className="text-[9px] text-ink/55">{content.footer.copyright}</p>
            <a
              href="#top"
              onClick={() => playSound('tick')}
              className="inline-flex items-center gap-1.5 font-body text-[10px] font-semibold text-moss transition hover:text-moss-dark"
            >
              {content.footer.backToTop}
              <ArrowUp size={12} />
            </a>
          </footer>
        </div>

        <div
          className={`fixed bottom-5 left-1/2 z-90 w-max max-w-[calc(100vw-32px)] -translate-x-1/2 transition-all duration-300 ${toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-ink px-4 py-2.5 text-white shadow-2xl">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full ${toast?.tone === 'ochre' ? 'bg-ochre' : 'bg-moss'}`}>
              <Check size={11} strokeWidth={3} />
            </span>
            <span className="text-[11px] font-medium">{toast?.message}</span>
          </div>
        </div>

        <SessionDrawer
          open={drawerOpen}
          initialTopic={sessionTopic}
          onClose={closeDrawer}
          onNotify={(message) => notify(message, 'moss')}
        />
      </div>
      <PrintSheet />
    </>
  );
}
