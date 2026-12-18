import { Reveal } from './Reveal'
import { FeatureCard } from './FeatureCard'
import { Eyebrow } from './Eyebrow'
import { features, site } from '../content'

export function Features() {
  return (
    <section className="section" id="features" aria-labelledby="features-title">
      <div className="container-page">
        <Reveal>
          <Eyebrow>{`WHY ${site.name.toUpperCase()}`}</Eyebrow>
          <h2 className="display-2 mt-3" id="features-title">
            Six features, no asterisks.
          </h2>
        </Reveal>

        <div className="features-grid">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.05}>
              <FeatureCard {...feature} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}