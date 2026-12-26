export interface ProgrammeItem {
  time: string
  title: string
  description: string
}

export interface FooterLink {
  label: string
  href: string
  external: boolean
}

export const content = {
  meta: {
    title: 'Copper Needle 88.4 — Vinyl Radio Launch Countdown',
    description:
      'Copper Needle 88.4 FM, an independent vinyl-only radio station: a live countdown to first transmission with a broadcast turntable and VU console, programme ledger and local-only pressing list.',
  },
  brand: {
    name: 'Copper Needle',
    wordmark: 'COPPER NEEDLE',
    frequency: '88.4 FM',
    tagline: 'INDEPENDENT VINYL BROADCAST',
    taglineFull: 'INDEPENDENT VINYL BROADCAST · 88.4 FM',
    booth: 'Basement Studio B · Live on 88.4 FM',
  },
  launchDate: '2027-02-20T20:00:00Z',
  launchHuman: '20 February 2027 · 20:00 UTC',
  launchStamp: '20 FEB 2027 · 20:00 UTC',
  overline: 'VOL. 01 — FIRST TRANSMISSION',
  headline: {
    lead: 'Warm wax.',
    accent: 'First signal.',
  },
  lead:
    'An independent, vinyl-only radio booth spinning deep cuts, field recordings and local selectors from first light. One community frequency, zero algorithm playlists.',
  header: {
    clockLabel: 'Studio local wall-clock time',
    localSuffix: 'LOCAL',
    standby: 'STANDBY',
    onAir: 'ON AIR',
  },
  countdown: {
    regionLabel: 'Time to first transmission',
    headerLabel: 'TIME TO FIRST TRANSMISSION',
    carrierLabel: 'CARRIER LOCKED',
    liveCarrierLabel: 'TRANSMITTER ACTIVE',
    labels: {
      days: 'Days',
      hours: 'Hours',
      minutes: 'Min',
      seconds: 'Sec',
    },
    liveBadge: 'ON AIR',
    done: 'We are live on 88.4 FM.',
    doneRegionLabel: 'Station broadcast status: now on air',
  },
  capture: {
    eyebrow: 'JOIN THE PRESSING LIST',
    noteTag: 'ONE DISPATCH · ZERO NOISE',
    title: 'Join the pressing list',
    description:
      'Leave an email for one dispatch at launch — stored locally in this demo.',
    label: 'Email address for the pressing list',
    placeholder: 'selector@example.org',
    submit: 'Notify my dial',
    invalid: 'Enter a complete email address, such as selector@example.org.',
    smallPrint: 'Saved in this browser only — this demo sends nothing.',
    storageBlocked: 'Browser storage is blocked here, so nothing was saved.',
    removed: 'Address removed from this browser.',
    storageBlockedInline:
      'Local storage is unavailable in this browser. Nothing was saved — note the launch time above.',
    savedLead: 'On the pressing list:',
    savedNote: 'Saved in this browser only — this demo sends nothing.',
    forget: 'Forget this address',
  },
  programme: {
    label: 'OPENING WEEK PROGRAMME',
    timeNote: 'ALL TIMES LOCAL',
    items: [
      {
        time: '06:00',
        title: 'Dawn Crackle',
        description: 'Needle-drop ambience and dawn field recordings.',
      },
      {
        time: '14:00',
        title: 'Basement Selectors',
        description: 'Local selectors dig deep soul, jazz and dub plates.',
      },
      {
        time: '21:00',
        title: 'Night Wax Library',
        description: 'After-hours electronic oddities and quiet storm LPs.',
      },
    ] satisfies ProgrammeItem[],
  },
  deck: {
    model: 'MODEL CN-884 · BELT-DRIVE PHONO UNIT',
    rpm33Label: '33⅓ RPM',
    rpm45Label: '45 RPM',
    speedGroupLabel: 'Platter speed',
    speed33: '33⅓',
    speed45: '45',
    cue: 'Cue',
    park: 'Park',
    cueAria: 'Cue tonearm onto the record',
    parkAria: 'Park tonearm on its rest',
    lampStandby: 'STANDBY',
    lampStandbySub: 'WARMING UP',
    lampLive: 'ON AIR',
    lampLiveSub: 'TRANSMITTING',
    specLine: 'STEREO · 33⅓ / 45 RPM · WARM PHONO STAGE',
    caption: 'ANALOG BENCH TEST · MODEL CN-884',
    hint: 'Select 33⅓ or 45 RPM to switch platter speed.',
    vuLeft: 'L',
    vuRight: 'R',
  },
  footer: {
    copyright: '© Copper Needle Radio Collective · Fictional station demo',
    privacy: 'Emails stay in this browser.',
    newWindowNote: '(opens in a new tab)',
    links: [
      { label: 'Signal charter', href: 'https://example.com', external: true },
      { label: 'Frequency map', href: 'https://example.org', external: true },
      { label: 'studio@example.com', href: 'mailto:studio@example.com', external: false },
    ] satisfies FooterLink[],
  },
} as const
