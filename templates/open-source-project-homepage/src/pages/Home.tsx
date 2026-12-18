import { Check } from 'lucide-react'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Reveal } from '../components/Reveal'
import { InstallStrip } from '../components/InstallStrip'
import { CodePanel } from '../components/CodePanel'
import { Features } from '../components/Features'
import { Counters } from '../components/Counters'
import { Humans } from '../components/Humans'
import { DocsCard } from '../components/DocsCard'
import { SponsorsCard } from '../components/Sponsors'
import { Changelog } from '../components/Changelog'
import { hero, quickPoints } from '../content'

export function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="container-page">
            <div className="hero-column">
              <Reveal>
                <p className="eyebrow">{hero.eyebrow}</p>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="display-1 mt-4" id="hero-title">
                  <span className="block">{hero.titleLines[0]}</span>
                  <span className="block">
                    {hero.titleLines[1]}
                    <span className="text-term-green">.</span>
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="pitch mx-auto mt-5 max-w-[620px]">{hero.pitch}</p>
              </Reveal>

              <Reveal delay={0.15}>
                <InstallStrip />
              </Reveal>

              <Reveal delay={0.2}>
                <div className="hero-actions">
                  <a className="btn btn-primary" href={hero.primary.href}>
                    {hero.primary.label}
                  </a>
                  <a className="btn btn-secondary" href={hero.secondary.href}>
                    {hero.secondary.label}
                  </a>
                </div>
              </Reveal>

              <Reveal delay={0.25}>
                <p className="caption mt-5">{hero.caption}</p>
              </Reveal>
            </div>

            <div id="sample" className="mt-14">
              <Reveal>
                <CodePanel />
              </Reveal>

              <ul className="quick-lines">
                {quickPoints.map((point) => (
                  <li className="quick-line" key={point}>
                    <Check size={15} strokeWidth={2.4} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Features />
        <Counters />
        <Humans />

        <section className="section" id="docs">
          <div className="container-page">
            <h2 className="sr-only">Documentation and sponsorship</h2>
            <div className="cards-2">
              <Reveal>
                <DocsCard />
              </Reveal>
              <Reveal delay={0.06}>
                <SponsorsCard />
              </Reveal>
            </div>
          </div>
        </section>

        <Changelog />
      </main>

      <Footer />
    </>
  )
}
