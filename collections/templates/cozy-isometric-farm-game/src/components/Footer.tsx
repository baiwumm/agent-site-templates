import { copy } from '../content'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span className="footer-tagline">{copy.footer.tagline}</span>
        <span className="footer-saved">{copy.footer.saved}</span>
      </div>
    </footer>
  )
}
