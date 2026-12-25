import { useState } from 'react'
import { content, type Mode, type TrackId } from './content'
import Toolbar from './components/Toolbar'
import Masthead from './components/Masthead'
import Scoreboard from './components/Scoreboard'
import QuotaChart from './components/QuotaChart'
import QuotaTable from './components/QuotaTable'
import Experience from './components/Experience'
import Credentials from './components/Credentials'
import Footer from './components/Footer'

export default function App() {
  const [mode, setMode] = useState<Mode>('portfolio')
  const [track, setTrack] = useState<'all' | TrackId>('all')

  // The ATS document always prints every role; the filter is a Portfolio Mode control.
  const visibleTrack = mode === 'ats' ? 'all' : track

  return (
    <div data-mode={mode} className="min-h-dvh bg-stone print:bg-transparent">
      <a href="#resume" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-sheet">
        {content.skipLink}
      </a>

      <Toolbar mode={mode} onModeChange={setMode} track={track} onTrackChange={setTrack} />

      <main
        id="resume"
        tabIndex={-1}
        className="sheet-paper mx-auto mt-8 mb-8 w-full max-w-4xl bg-sheet px-5 py-8 shadow-[0_1px_2px_rgba(18,20,23,0.04),0_16px_48px_rgba(18,20,23,0.07)] outline-none sm:px-8 lg:px-12 lg:py-10 ats:max-w-3xl ats:border ats:border-rule ats:px-8 ats:py-10 print:mx-0 print:mt-0 print:mb-0 print:max-w-none print:px-0 print:py-0 print:shadow-none"
      >
        <Masthead />
        <Scoreboard />
        <QuotaChart />
        <QuotaTable />
        <Experience track={visibleTrack} />
        <Credentials />
        <Footer />
      </main>
    </div>
  )
}
