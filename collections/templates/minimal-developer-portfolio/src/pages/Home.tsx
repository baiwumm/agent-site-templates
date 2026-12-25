import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Intro } from '../components/Intro'
import { NightDesk } from '../components/NightDesk'
import { Now } from '../components/Now'
import { OpenSource } from '../components/OpenSource'
import { Projects } from '../components/Projects'
import { Writing } from '../components/Writing'

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-160 px-5 sm:px-8">
        <Intro />
        <div className="sm:mt-6">
          <Projects />
        </div>
        <NightDesk />
        <Writing />
        <OpenSource />
        <Now />
      </main>
      <Footer />
    </>
  )
}
