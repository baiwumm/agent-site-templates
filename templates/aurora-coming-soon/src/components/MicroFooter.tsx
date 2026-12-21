import { motion, useReducedMotion } from 'motion/react'
import { content } from '../content'
import { EASE } from '../lib/motion'
import SocialChip from './SocialChip'

/** Hairline-topped micro-footer: sample social chips on the left, copyright and credit on the right. */
export default function MicroFooter() {
  const reduce = Boolean(useReducedMotion())
  const { footer } = content

  return (
    <motion.footer
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, delay: 0.62, ease: EASE }}
      className="mt-auto"
    >
      <div className="mx-auto w-full max-w-shell px-6">
        <div className="border-t border-line/80 pb-5 pt-4 sm:pb-6 sm:pt-5">
          <div className="flex flex-col gap-3 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between min-[640px]:gap-6">
            <ul className="flex flex-wrap items-center gap-2.5">
              {footer.socials.map((social) => (
                <li key={social.label}>
                  <SocialChip social={social} />
                </li>
              ))}
            </ul>

            <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12.5px] leading-[1.5] text-mist">
              <span>{footer.copyright}</span>
              <a
                href={footer.credit.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-sm text-mist/70 transition-colors duration-160 ease-out hover:text-bone"
              >
                {footer.credit.text}
              </a>
            </p>
          </div>
        </div>
      </div>
    </motion.footer>
  )
}
