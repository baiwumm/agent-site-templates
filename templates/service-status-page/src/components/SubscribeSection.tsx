import { useState, type FormEvent } from 'react';
import { Bell, CircleAlert, Mail, RotateCcw } from 'lucide-react';
import { brand, subscribeSection } from '../content';

type OptionId = 'incidents' | 'maintenance';

/** Hand-drawn check that strokes in over 180ms on confirmation. */
function SavedCheck() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
      <polyline
        points="3 8.5 6.5 12 13 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="26"
        className="animate-check-draw"
      />
    </svg>
  );
}

export function SubscribeSection() {
  const form = subscribeSection.form;
  const [email, setEmail] = useState('');
  const [options, setOptions] = useState<Record<OptionId, boolean>>({
    incidents: true,
    maintenance: true,
  });
  const [errors, setErrors] = useState<{ email?: string; options?: string }>({});
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: { email?: string; options?: string } = {};
    const value = email.trim();
    if (!value) {
      next.email = form.errors.emailRequired;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      next.email = form.errors.emailInvalid;
    }
    if (!options.incidents && !options.maintenance) {
      next.options = form.errors.optionRequired;
    }
    setErrors(next);
    // Session-local only: nothing is transmitted, stored, or persisted.
    if (!next.email && !next.options) {
      setSaved(true);
    }
  }

  function handleReset() {
    setEmail('');
    setOptions({ incidents: true, maintenance: true });
    setErrors({});
    setSaved(false);
  }

  return (
    <section id={subscribeSection.id} className="mx-auto max-w-295 px-5 py-15 md:px-8 md:py-22">
      <div className="rounded-[20px] bg-panel p-6 text-panel-text md:p-10">
        <div className="grid gap-7 md:grid-cols-[5fr_7fr] md:gap-14">
          <div>
            <span className="grid size-10 place-items-center rounded-full bg-white/8">
              <Bell aria-hidden="true" className="size-5 text-panel-bar" strokeWidth={1.75} />
            </span>
            <p className="mt-5 font-mono text-xs tracking-[0.14em] text-panel-muted uppercase">
              {subscribeSection.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-[26px] font-semibold tracking-[-0.02em] md:text-[30px]">
              {subscribeSection.heading}
            </h2>
            <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-panel-muted">
              {subscribeSection.intro}
            </p>
          </div>

          <form noValidate onSubmit={handleSubmit}>
            <label htmlFor="subscribe-email" className="block text-sm font-medium">
              {form.emailLabel}
            </label>
            <div className="relative mt-2">
              <Mail
                aria-hidden="true"
                className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
              />
              <input
                id="subscribe-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={form.emailPlaceholder}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'subscribe-email-error' : undefined}
                className="focus-ring-panel h-12 w-full rounded-[10px] border-0 bg-surface pr-4 pl-11 text-[15px] text-ink transition duration-150 placeholder:text-muted"
              />
            </div>
            {errors.email && (
              <p
                id="subscribe-email-error"
                className="mt-2 flex items-start gap-1.5 text-[13px] text-panel-error"
              >
                <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {errors.email}
              </p>
            )}

            <fieldset className="mt-5">
              <legend className="sr-only">Update types</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {form.options.map((option) => (
                  <label key={option.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={options[option.id as OptionId]}
                      onChange={(event) =>
                        setOptions((current) => ({
                          ...current,
                          [option.id]: event.target.checked,
                        }))
                      }
                      className="size-4.5 accent-panel-bar"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
              {errors.options && (
                <p className="mt-2 flex items-start gap-1.5 text-[13px] text-panel-error">
                  <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  {errors.options}
                </p>
              )}
            </fieldset>

            <button
              type="submit"
              className="focus-ring-panel mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-panel-bar px-6 text-sm font-semibold text-ink transition duration-150 hover:brightness-105 md:w-auto"
            >
              {saved ? (
                <>
                  <SavedCheck />
                  {form.saved}
                </>
              ) : (
                form.submit
              )}
            </button>
            <p className="mt-3 font-mono text-xs text-panel-muted">{form.note}</p>

            {saved && (
              <div role="status" className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-[13px] text-panel-bar">{form.confirmation}</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="focus-ring-panel inline-flex items-center gap-1.5 rounded-[4px] text-[13px] text-panel-muted underline underline-offset-2 transition-colors duration-150 hover:text-panel-text"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {form.reset}
                </button>
              </div>
            )}
          </form>
        </div>

        <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/10 pt-5 text-[13px] text-panel-muted">
          <Mail aria-hidden="true" className="size-4" />
          {subscribeSection.supportLine}{' '}
          <a
            href={`mailto:${brand.supportEmail}`}
            className="text-panel-text underline underline-offset-2 transition-colors duration-150 hover:text-panel-bar"
          >
            {brand.supportEmail}
          </a>
        </p>
      </div>
    </section>
  );
}
