import { brandConfig, copy } from '../content'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span className="footer-tagline">{copy.footer.tagline}</span>
        <span className="footer-right">
          <span>{copy.footer.saved}</span>
          {brandConfig.credit.show && (
            <>
              <span className="footer-sep" aria-hidden="true">
                ·
              </span>
              <a className="footer-credit" href={brandConfig.credit.url} target="_blank" rel="noopener noreferrer">
                {brandConfig.credit.text}
              </a>
            </>
          )}
        </span>
      </div>
    </footer>
  )
}
