export type MaterialKey = 'timber' | 'lime-masonry' | 'survey'
export type MaterialFilter = 'all' | MaterialKey
export type ViewMode = 'portfolio' | 'plain'
export type CalloutId = '01' | '02' | '03' | '04'
export type VignetteKind = 'truss' | 'vault' | 'gable' | 'casement'

export interface Commission {
  code: string
  title: string
  client: string
  location: string
  dates: string
  shortSpan: string
  materials: MaterialKey[]
  vignette: VignetteKind
  figLabel: string
  outcomes: string[]
}

export interface Proficiency {
  name: string
  score: number
  level: string
  years: number
  note: string
}

export interface Role {
  title: string
  organization: string
  location: string
  dates: string
  bullets: string[]
}

export interface CalloutItem {
  id: CalloutId
  title: string
  shortLabel: string
  reference: string
  spec: string
  description: string
}

export const materialLabels: Record<MaterialKey, string> = {
  timber: 'Timber',
  'lime-masonry': 'Lime & masonry',
  survey: 'Survey & records',
}

export const content = {
  meta: {
    title: 'Maren Solberg — Architectural Conservator Field Ledger',
    description:
      'Warm-paper field ledger resume for architectural conservator Maren Solberg, with an interactive joinery survey plate, material filters and an ATS-safe A4 record.',
  },
  candidate: {
    name: 'Maren Solberg',
    firstName: 'Maren',
    lastName: 'Solberg',
    title: 'Architectural Conservator · Timber & Masonry Restoration',
    shortTitle: 'Architectural Conservator',
    district: 'Kolvik Harbour District',
    region: 'Bergen & Coastal District',
    locationLine: 'Kolvik Harbour District, Bergen & Coastal District',
    email: 'maren.solberg@example.com',
    website: 'https://example.com',
    availability: 'Booking site campaigns from September 2027 · Coastal work within 120 km of Kolvik',
    dossierCode: 'MS-01',
    yearsInPractice: 11,
    organization: 'Independent Conservation Practice',
  },
  summary:
    'Conservator with eleven years of practice repairing pre-1900 timber frames, lime renders and coastal masonry across the Bergen & Coastal District. I write minimum-intervention repair schedules grounded in measured survey, mortar sampling and moisture diagnostics, then work beside joiners and masons on the scaffold until each splice and render coat cures. Every repair is recorded so the next conservator can read what was retained, what was spliced and why.',
  coreCompetencies: [
    'Timber frame conservation',
    'Stopped-splayed scarf and mortise-and-tenon repair',
    'Air-dried oak peg making',
    'Lime putty and hot-mixed mortar specification',
    'Render keying and three-coat plastering',
    'Granite and rubble stone repointing',
    'Measured survey and orthographic recording',
    'Moisture and salt diagnostics',
    'Historic casement and shutter joinery',
    'Heritage method statements and condition registers',
  ],
  materialFilters: [
    { key: 'all' as MaterialFilter, label: 'All work' },
    { key: 'timber' as MaterialFilter, label: 'Timber' },
    { key: 'lime-masonry' as MaterialFilter, label: 'Lime & masonry' },
    { key: 'survey' as MaterialFilter, label: 'Survey & records' },
  ],
  commissions: [
    {
      code: 'RF-14',
      title: 'Fjellvik Boat Hall Roof Trusses',
      client: 'Fjellvik Restoration Cooperative',
      location: 'Saltnes slipway, Kolvik',
      dates: 'Apr 2022 — Oct 2024',
      shortSpan: '2022 — 2024',
      materials: ['timber'],
      vignette: 'truss',
      figLabel: 'FIG. A · KING-POST TRUSS',
      outcomes: [
        'Spliced 14 decayed oak tie-beam ends with stopped-splayed scarfs and 118 oak pegs, keeping 92% of original framing.',
        'Cut framing moisture from 28% to 15% by opening 40 mm ventilated eaves cavities and re-bedding slates on battens.',
      ],
    },
    {
      code: 'LM-09',
      title: 'Solstrand Chapel Lime Vault Re-plastering',
      client: 'Solstrand Heritage Trust',
      location: 'Solstrand headland, outer coast',
      dates: 'Mar 2024 — Aug 2025',
      shortSpan: '2024 — 2025',
      materials: ['lime-masonry', 'survey'],
      figLabel: 'FIG. B · BARREL VAULT',
      vignette: 'vault',
      outcomes: [
        'Re-plastered 640 m² of salt-laden vaults in three lime putty coats matched from 14 mortar sample analyses.',
        'Lowered internal relative humidity by 19 points by clearing 36 wall vents and reopening stone drip channels.',
      ],
    },
    {
      code: 'HW-22',
      title: 'Harbour Warehouse Survey & Sill Splicing',
      client: 'Kolvik Maritime Museum',
      location: 'Kolvik Harbour District',
      dates: 'Sep 2023 — May 2024',
      shortSpan: '2023 — 2024',
      materials: ['survey', 'lime-masonry', 'timber'],
      vignette: 'gable',
      figLabel: 'FIG. C · WHARF GABLE',
      outcomes: [
        'Surveyed 1,850 m² of wharf elevations by total station and photogrammetry into 42 annotated condition sheets.',
        'Detailed sill splices and granite repointing that retained 88 m of seaward wall without dismantling.',
      ],
    },
    {
      code: 'WS-07',
      title: 'Customs House Window & Shutter Joinery',
      client: 'Solstrand Heritage Trust',
      location: 'Old customs quay, Kolvik',
      dates: 'May 2021 — Jun 2022',
      shortSpan: '2021 — 2022',
      materials: ['timber'],
      vignette: 'casement',
      figLabel: 'FIG. D · CASEMENT LIGHT',
      outcomes: [
        'Repaired 48 oak casements and 24 shutters with matching Dutchman inserts and 1,260 hand-cut oak pins.',
        'Raised frame air-tightness by 61% with concealed bronze draught strips while retaining original glass.',
      ],
    },
  ] as Commission[],
  proficiencies: [
    {
      name: 'Traditional timber joinery',
      score: 9,
      level: 'advanced',
      years: 11,
      note: 'Stopped-splayed scarfs, drawbored tenons and Dutchman repairs in air-dried and green oak.',
    },
    {
      name: 'Lime mortar specification',
      score: 8,
      level: 'advanced',
      years: 10,
      note: 'Hot-mixed and putty-based mixes tuned to aggregate grading, salt load and coastal exposure class.',
    },
    {
      name: 'Measured survey & CAD',
      score: 8,
      level: 'advanced',
      years: 9,
      note: 'Total-station control networks, rectified elevations and layered conservation record drawings.',
    },
    {
      name: 'Photogrammetry & records',
      score: 7,
      level: 'proficient',
      years: 6,
      note: 'Close-range capture scaled by coded targets for deterioration mapping and archive drawing sheets.',
    },
    {
      name: 'Site conservation planning',
      score: 9,
      level: 'advanced',
      years: 9,
      note: 'Method statements, phased scaffold plans and heritage authority tender documentation.',
    },
  ] satisfies Proficiency[],
  proficiencyScaleMax: 10,
  roles: [
    {
      title: 'Senior Architectural Conservator',
      organization: 'Fjellvik Restoration Cooperative',
      location: 'Kolvik Harbour District',
      dates: 'Jan 2022 — Present',
      bullets: [
        'Lead a six-person timber and masonry bench through 23 listed-structure repair campaigns on the coast.',
        'Wrote 31 minimum-intervention method statements accepted by the municipal heritage officer without revision.',
        'Introduced a wet-work curing log that cut lime plaster shrinkage cracking on monitored panels by 70%.',
      ],
    },
    {
      title: 'Project Conservator, Timber & Joinery',
      organization: 'Kolvik Maritime Museum',
      location: 'Kolvik Harbour District',
      dates: 'Mar 2018 — Dec 2021',
      bullets: [
        'Surveyed and repaired boathouse frames, slipway gantries and oak window joinery dated 1740–1910.',
        'Built a timber component register linking 3,400 photographed joints to annotated repair drawings.',
        'Trained 14 museum technicians in hand-sawn tenon layout, peg turning and lath removal.',
      ],
    },
    {
      title: 'Site Mason & Lime Specialist',
      organization: 'Solstrand Heritage Trust',
      location: 'Solstrand and outer islands',
      dates: 'Jun 2016 — Feb 2018',
      bullets: [
        'Repointed granite and rubble sea walls with hot-mixed lime mortars batched to aggregate moisture tests.',
        'Mapped salt and water ingress across 11 coastal chapels and storehouses for phased repair budgets.',
      ],
    },
    {
      title: 'Restoration Joinery Trainee',
      organization: 'Nordvik Technical College Heritage Workshop',
      location: 'Nordvik',
      dates: 'Aug 2014 — May 2016',
      bullets: [
        'Completed 1,800 workshop hours in framing layout, tool sharpening and hand-sawn joinery.',
        'Built a full-scale 4 m oak test bay with drawbored mortise-and-tenon joints within tolerance.',
      ],
    },
  ] satisfies Role[],
  education: {
    qualification: 'Higher Diploma in Architectural Conservation & Timber Technology',
    school: 'Nordvik Technical College',
    dates: '2012 — 2016',
    detail:
      'Completed part-time alongside apprenticeship; thesis on moisture movement in lime-plastered coastal frames (distinction).',
  },
  credentials: [
    'Chartered Member — Nordic Guild of Building Conservators (since 2020)',
    'Level 3 Certificate in Lime Technology & Hot-Mixed Mortars',
    'Heritage Site Safety, Scaffold Inspection & Work at Height',
    'Member — Coastal Timber Heritage Study Group',
  ],
  callouts: [
    {
      id: '01',
      title: 'Scarf splice',
      shortLabel: 'Scarf splice',
      reference: 'DETAIL 01 / STOPPED-SPLAYED SCARF',
      spec: 'Splay 1:6 · Stop shoulder 20 mm · Drawbore 1.5°',
      description:
        'A stopped-splayed scarf joins a new oak tie-beam end to the retained historic length. The sloped splay spreads bending stress along the grain while the square stop shoulder takes direct tension without relying on glue. Both halves are cut with a handsaw and honed to a 0.4 mm bedding fit before assembly.',
    },
    {
      id: '02',
      title: 'Oak peg',
      shortLabel: 'Oak peg',
      reference: 'DETAIL 02 / DRAWBORED OAK PEG',
      spec: 'Ø24 mm air-dried oak · Riv-cut grain · Drawbore 3 mm',
      description:
        'Riven oak pegs are driven through offset drawbore holes so the tenon is pulled tight against its shoulder purely by wood-on-wood bearing. Pegs are dried to 12% moisture and chamfered by hand, never glued, allowing future conservators to drill and withdraw them without damaging historic mortises.',
    },
    {
      id: '03',
      title: 'Lime render key',
      shortLabel: 'Lime render key',
      reference: 'DETAIL 03 / SCRATCH COAT KEY',
      spec: 'CL90 lime putty · 2.5:1 aggregate · 18 mm first coat',
      description:
        'The first scratch coat is pressed firmly into the lath gaps and combed with diagonal grooves before it stiffens. These grooves form a mechanical key for the second float coat and prevent delamination. Mixes are matched to historic mortar samples so vapour permeability stays higher than the surrounding masonry.',
    },
    {
      id: '04',
      title: 'Ventilated cavity',
      shortLabel: 'Ventilated cavity',
      reference: 'DETAIL 04 / BACKING & AIR GAP',
      spec: '25 mm clear air gap · Riven oak laths · Vent pitch 600 mm',
      description:
        'Behind the render, horizontal riven oak laths are nailed with a 6 mm gap between slats and stand proud of the framing on vertical battens. The clear cavity behind the laths lets incidental moisture drain and evaporate rather than sitting against the timber, and wall vents are kept unblocked at sill and eaves level.',
    },
  ] satisfies CalloutItem[],
}
