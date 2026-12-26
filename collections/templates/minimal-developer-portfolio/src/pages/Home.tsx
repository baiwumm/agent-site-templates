import { Contact } from '../components/Contact'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Hero } from '../components/Hero'
import { OpenSource } from '../components/OpenSource'
import { Projects } from '../components/Projects'
import { Writing } from '../components/Writing'

export default function Home() {
  return (
    <div id="top" className="min-h-screen bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-2.5 focus:font-mono focus:text-sm focus:text-on-accent"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Hero />
        <Projects />
        <div className="grid grid-cols-1 gap-14 border-t border-line py-16 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
          <OpenSource />
          <Writing />
        </div>
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
