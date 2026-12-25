import { ArrowUpRight, Heart } from 'lucide-react'
import { sponsors } from '../content'

export function SponsorsCard() {
  return (
    <div className="panel-card" id="sponsors">
      <h3 className="h3">Sponsors</h3>
      <p className="panel-line">{sponsors.line}</p>

      <div className="tiers">
        {sponsors.tiers.map((tier) => (
          <div className="tier" key={tier.name}>
            <Heart className="tier-heart" size={15} strokeWidth={2} aria-hidden="true" />
            <div className="tier-main">
              <p className="tier-name">
                {tier.name}
                <span className="tier-price">{tier.price}</span>
              </p>
              <p className="tier-perk">{tier.perk}</p>
            </div>
            <a className="tier-link link-draw" href={tier.href} aria-label={`Sponsor at the ${tier.name} tier`}>
              Sponsor
              <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}