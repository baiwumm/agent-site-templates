import { useState } from 'react'
import { content, type MaterialFilter, type ViewMode } from './content'
import { CommissionsSection } from './components/CommissionList'
import { JoineryExhibit } from './components/JoineryPlate'
import { LedgerHeader } from './components/LedgerHeader'
import { PlainToolbar } from './components/PlainRecord'
import { ProficiencyLedger } from './components/ProficiencyLedger'
import {
  CoreCompetenciesBlock,
  CredentialsBlock,
  IdentityBlock,
  MaterialFilterBlock,
  StampBlock,
  SummaryBlock,
} from './components/ProfileRail'
import { EducationSection, ExperienceSection } from './components/Timeline'

export default function App() {
  const [view, setView] = useState<ViewMode>('portfolio')
  const [filter, setFilter] = useState<MaterialFilter>('all')

  const totalCount = content.commissions.length
  const counts: Record<MaterialFilter, number> = {
    all: totalCount,
    timber: content.commissions.filter((item) => item.materials.includes('timber')).length,
    'lime-masonry': content.commissions.filter((item) => item.materials.includes('lime-masonry')).length,
    survey: content.commissions.filter((item) => item.materials.includes('survey')).length,
  }

  const visibleCount =
    filter === 'all'
      ? totalCount
      : content.commissions.filter((item) => item.materials.includes(filter)).length

  return (
    <div data-view={view} className="app-root min-h-screen bg-paper font-sans text-ink">
      <a href="#record-main" className="skip-link">
        Skip to main record
      </a>

      {view === 'portfolio' ? (
        <LedgerHeader view={view} onViewChange={setView} />
      ) : (
        <PlainToolbar view={view} onViewChange={setView} />
      )}

      <div className="sheet-surround mx-auto w-full max-w-340 px-4 py-5 sm:px-6 lg:px-8">
        <main id="record-main" className="record-sheet">
          <div className="folio-layout">
            <aside className="left-rail" aria-label="Candidate profile, material index and credentials">
              <IdentityBlock />
              <MaterialFilterBlock
                filter={filter}
                onChange={setFilter}
                counts={counts}
                visibleCount={visibleCount}
                totalCount={content.commissions.length}
              />
              <SummaryBlock />
              <CoreCompetenciesBlock />
              <CredentialsBlock />
              <StampBlock />
            </aside>

            <div className="main-folio">
              <section className="hero-block folio-only" aria-label="Interactive joinery survey plate">
                <JoineryExhibit />
              </section>
              <CommissionsSection filter={filter} onClearFilter={() => setFilter('all')} />
              <ProficiencyLedger />
              <ExperienceSection />
              <EducationSection />
            </div>
          </div>

          <footer className="folio-colophon folio-only mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 font-mono text-[10.5px] text-ink-soft">
            <span>FIELD LEDGER MS-01 · COMPILED FROM FIELD CONDITION SURVEYS</span>
            <span>SOURCE SERIF 4 · DM SANS · IBM PLEX MONO</span>
          </footer>

          <p className="plain-closing plain-only">
            References and detailed condition survey reports are available on request.
          </p>
        </main>
      </div>
    </div>
  )
}
