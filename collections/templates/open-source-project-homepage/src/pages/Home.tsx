import { useState } from 'react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Reveal } from '../components/Reveal'
import { InstallCommand } from '../components/InstallCommand'
import { MaskTheater } from '../components/MaskTheater'
import { MaskAtlas } from '../components/MaskAtlas'
import { AdapterMatrix } from '../components/AdapterMatrix'
import { CodeLab } from '../components/CodeLab'
import { MaintainerTable } from '../components/MaintainerTable'
import { DocsPath } from '../components/DocsPath'
import { ReleaseTimeline } from '../components/ReleaseTimeline'
import { adaptersSection, hero, maintainersSection } from '../content'
import type { MaskKey } from '../content'

export function Home() {
  const [selectedKey, setSelectedKey] = useState<MaskKey>('CIRCLE')

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />

      <main id="main">
        <section id="theater" aria-labelledby="hero-title" className="blueprint-grid">
          <div className="mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-20 lg:px-8 lg:pt-16 lg:pb-24">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <Reveal className="min-w-0 lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-cobalt/10 px-2.5 py-1 font-mono text-xs font-bold text-cobalt">
                    {hero.licenseBadge}
                  </span>
                  {hero.metaChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-line bg-card px-2.5 py-1 font-mono text-xs text-muted"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <h1
                  id="hero-title"
                  className="mt-6 font-sans text-4xl leading-[1.08] font-bold tracking-tight text-ink sm:text-5xl lg:text-[52px]"
                >
                  {hero.titleLead} {hero.titleTail}
                  <span className="text-cobalt">.</span>
                </h1>

                <p className="mt-5 text-base leading-relaxed text-muted sm:text-[17px]">
                  {hero.pitch}
                </p>

                <div className="mt-7">
                  <InstallCommand />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={hero.primary.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-cobalt px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-cobalt-deep"
                  >
                    {hero.primary.label} ↗
                  </a>
                  <a
                    href="#masks"
                    className="inline-flex items-center rounded-xl border border-line bg-card px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-cobalt hover:text-cobalt"
                  >
                    {hero.secondary.label}
                  </a>
                </div>
              </Reveal>

              <Reveal className="min-w-0 lg:col-span-7" delay={0.06}>
                <MaskTheater selectedKey={selectedKey} onSelectMask={setSelectedKey} />
              </Reveal>
            </div>
          </div>
        </section>

        <section id="masks" className="border-t border-line py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <MaskAtlas selectedKey={selectedKey} onSelectMask={setSelectedKey} />
          </div>
        </section>

        <section id="adapters" className="border-t border-line py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-cobalt">
                <span aria-hidden="true" className="h-2 w-2 rounded-xs bg-cobalt" />
                {adaptersSection.eyebrow}
              </p>
              <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {adaptersSection.title}
              </h2>
              <p className="mt-3 max-w-2xl text-base text-muted">{adaptersSection.line}</p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <AdapterMatrix />
              <CodeLab />
            </div>
          </div>
        </section>

        <section id="maintainers" className="border-t border-line py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-cobalt">
                <span aria-hidden="true" className="h-2 w-2 rounded-xs bg-cobalt" />
                {maintainersSection.eyebrow}
              </p>
              <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {maintainersSection.title}
              </h2>
              <p className="mt-3 max-w-2xl text-base text-muted">{maintainersSection.line}</p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <MaintainerTable />
              </div>
              <div className="min-w-0 lg:col-span-5">
                <DocsPath />
              </div>
            </div>
          </div>
        </section>

        <section id="releases" className="border-t border-line py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ReleaseTimeline />
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
