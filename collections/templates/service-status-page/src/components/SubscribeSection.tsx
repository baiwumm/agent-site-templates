import { useState, type FormEvent } from 'react';
import { Bell, CircleAlert, CircleCheck, Mail, RotateCcw } from 'lucide-react';
import { brand, subscribeSection } from '../content';

type ChannelId = (typeof subscribeSection.form.channels)[number]['id'];

export function SubscribeSection() {
  const { form, method } = subscribeSection;
  const [channel, setChannel] = useState<ChannelId>('alerts');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      setError(form.errors.emailRequired);
      setConfirmed(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(form.errors.emailInvalid);
      setConfirmed(false);
      return;
    }
    setError(null);
    // In-memory confirmation only: never sent, never written to storage.
    setConfirmed(true);
  }

  function handleReset() {
    setChannel('alerts');
    setEmail('');
    setError(null);
    setConfirmed(false);
  }

  return (
    <section
      id={subscribeSection.id}
      aria-labelledby="updates-heading"
      className="scroll-mt-6 mx-auto max-w-310 px-5 py-14 sm:px-8 md:py-20"
    >
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Honest non-persisting sample form */}
        <div className="rounded-xl border border-hairline bg-surface p-6 shadow-card sm:p-8 lg:col-span-7">
          <p className="font-mono text-[11px] tracking-widest text-sonar-deep uppercase">
            {subscribeSection.eyebrow}
          </p>
          <h2
            id="updates-heading"
            className="mt-2 font-display text-[26px] font-semibold tracking-tight md:text-[30px]"
          >
            {subscribeSection.heading}
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
            {subscribeSection.intro}
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-6">
            <fieldset>
              <legend className="text-sm font-medium text-ink">{form.channelLabel}</legend>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {form.channels.map((option) => {
                  const selected = channel === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3.5 transition-colors duration-150 ${
                        selected
                          ? 'border-sonar bg-sonar-soft/60'
                          : 'border-hairline bg-surface hover:border-muted'
                      }`}
                    >
                      <input
                        type="radio"
                        name="channel"
                        value={option.id}
                        checked={selected}
                        onChange={() => {
                          setChannel(option.id);
                          setConfirmed(false);
                        }}
                        className="mt-0.5 size-4 accent-sonar"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-ink">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted">
                          {option.detail}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5">
              <label htmlFor="subscribe-email" className="block text-sm font-medium text-ink">
                {form.emailLabel}
              </label>
              <div className="relative mt-2">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
                />
                <input
                  id="subscribe-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={form.emailPlaceholder}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                    if (confirmed) setConfirmed(false);
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'subscribe-email-error' : 'subscribe-form-note'}
                  className={`h-11 w-full rounded-lg border bg-surface pr-3.5 pl-10 text-sm text-ink transition-colors duration-150 placeholder:text-muted/70 ${
                    error ? 'border-outage' : 'border-hairline'
                  }`}
                />
              </div>
              {error && (
                <p
                  id="subscribe-email-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-xs font-medium text-outage"
                >
                  <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sonar-deep sm:w-auto"
            >
              <Bell aria-hidden="true" className="size-4" />
              {form.submit}
            </button>
            <p id="subscribe-form-note" className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
              {form.note}
            </p>

            {confirmed && (
              <div
                role="status"
                className="mt-5 rounded-lg border border-sonar/30 bg-sonar-soft p-4"
              >
                <p className="flex items-center gap-2 text-sm font-semibold text-sonar-deep">
                  <CircleCheck aria-hidden="true" className="size-4" />
                  {form.confirmationTitle}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{form.confirmation}</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xs text-xs font-semibold text-sonar-deep underline underline-offset-2 hover:text-ink"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {form.reset}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Methodology side note */}
        <aside className="rounded-xl bg-navy p-6 text-white shadow-card sm:p-8 lg:col-span-5">
          <p className="font-mono text-[11px] tracking-widest text-mint uppercase">
            {method.eyebrow}
          </p>
          <h3 className="mt-2 font-display text-[22px] font-semibold tracking-tight">
            {method.heading}
          </h3>

          <ol className="mt-6 flex flex-col gap-5">
            {method.points.map((point, index) => (
              <li key={point.title} className="flex items-start gap-3.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-xs border border-mint/30 bg-mint/10 font-mono text-xs font-medium text-mint">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{point.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/70 sm:text-[13px]">
                    {point.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-white/10 pt-5 text-xs text-white/70">
            <Mail aria-hidden="true" className="size-3.5 text-mint" />
            <span>{subscribeSection.supportLine}:</span>
            <a
              href={`mailto:${brand.supportEmail}`}
              className="focus-navy font-mono text-mint underline underline-offset-4 hover:text-white"
            >
              {brand.supportEmail}
            </a>
          </p>
        </aside>
      </div>
    </section>
  );
}
