import { BrandGlyph } from './BrandGlyph'
import { ChatGlyph, IssueGlyph, RepoGlyph } from './CommunityGlyphs'
import { footer, site } from '../content'

const glyphs = [RepoGlyph, IssueGlyph, ChatGlyph]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-page">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <BrandGlyph size={18} />
              {site.name}
            </div>
            <p className="footer-line">{footer.line}</p>
          </div>

          <div className="community">
            {footer.community.map((item, index) => {
              const Glyph = glyphs[index] ?? RepoGlyph
              return (
                <a key={item.label} className="community-link" href={item.href}>
                  <Glyph />
                  {item.label}
                </a>
              )
            })}
          </div>

          <p className="footer-note">{footer.note}</p>
        </div>

        <div className="footer-bottom">
          <span>{footer.bottom}</span>
          <a className="credit-link" href={footer.credit.href}>
            {footer.credit.label}
          </a>
        </div>
      </div>
    </footer>
  )
}