import type { FaqCopy, FaqItem } from './types/faq';

const items: FaqItem[] = [
  {
    id: 'kiln-1',
    ticketCode: 'K-01',
    category: 'booking',
    categoryLabel: 'Booking',
    question: 'Do I need pottery experience before booking a weekend wheel class?',
    answer:
      'No experience needed. We cap each weekend class at six wheels so instructors can help with centering hands-on. You leave with two greenware pieces, which we bisque-fire and glaze in your chosen house glaze.',
    specLabel: 'Class format',
    specValue: 'Max 6 wheels · 3 hours',
  },
  {
    id: 'kiln-2',
    ticketCode: 'K-02',
    category: 'firing',
    categoryLabel: 'Firing',
    question: 'How long does bisque and glaze firing take from drop-off?',
    answer:
      'Pieces take five to seven studio days door to door. Bisque fires at 980°C over two days including cooling, then glaze fires at cone 04 (~1040°C) on the next cycle. Thick or heavily carved work may need an extra drying day.',
    specLabel: 'Kiln schedule',
    specValue: '980°C bisque · 1040°C glaze',
  },
  {
    id: 'kiln-3',
    ticketCode: 'K-03',
    category: 'glazing',
    categoryLabel: 'Glazing',
    question: 'Can I use my own food-safe glaze recipe on studio pieces?',
    answer:
      'Yes, after a test tile. Bring 100 g of labelled dry glaze with its clay body and target temperature noted. We fire it beside a reference tile on our next firing night and log it under your name once it passes a lead-free and crazing check.',
    specLabel: 'Glaze testing',
    specValue: '100 g sample + test tile',
  },
  {
    id: 'kiln-4',
    ticketCode: 'K-04',
    category: 'firing',
    categoryLabel: 'Firing',
    question: 'What happens if one of my pieces cracks or sticks to the shelf?',
    answer:
      'We photograph every load and keep a shelf map, so we can show you why a piece cracked or stuck and how to adjust wall thickness or foot rings next time. Re-firing an untouched glaze slip is free; studio labor on a class remake is half rate.',
    specLabel: 'Shelf care',
    specValue: 'Loading map per firing',
  },
  {
    id: 'kiln-5',
    ticketCode: 'K-05',
    category: 'pickup',
    categoryLabel: 'Pickup',
    question: 'How long do you store finished work before I collect it?',
    answer:
      'Finished work sits on labelled shelves for 30 calendar days after your pickup email, tagged with your name and firing batch. Travelling longer? Reply to that email and we extend storage another 30 days free.',
    specLabel: 'Shelf storage',
    specValue: '30 days free + extension',
  },
  {
    id: 'kiln-6',
    ticketCode: 'K-06',
    category: 'pickup',
    categoryLabel: 'Pickup',
    question: 'Can finished ceramics be shipped to another city safely?',
    answer:
      'Yes. Orders are double-boxed with a suspended inner carton and biodegradable chips, sent tracked and insured. We confirm a weight-based quote before dispatch; tall necks and sculptural spikes get custom-cut foam cradles.',
    specLabel: 'Packing method',
    specValue: 'Double-boxed + insured',
  },
];

const copy: FaqCopy = {
  eyebrow: 'KILNFOLK FIRING GUIDE',
  studioBadge: 'CONE 04 · STUDIO NOTES',
  heading: 'Kiln tickets, pulled in order.',
  subheading:
    'Booking a wheel, reading a firing schedule, or collecting your glaze test — filter by bench note below.',
  allCategoriesLabel: 'All tickets',
  categories: [
    { id: 'booking', label: 'Booking' },
    { id: 'firing', label: 'Firing' },
    { id: 'glazing', label: 'Glazing' },
    { id: 'pickup', label: 'Pickup' },
  ],
  expandAll: 'Pull all open',
  collapseAll: 'Stack closed',
  singleModeHint: 'Bulk expand is unavailable in single-open mode.',
  countTemplate: '{visible} tickets · {open} open',
  noMatches: 'No tickets here',
  emptyTitle: 'No kiln tickets on this bench',
  emptyBody: 'Choose another category pill above or pull all tickets back onto the bench.',
  emptyAction: 'Show all tickets',
};

export const content = {
  meta: {
    title: 'Kilnfolk — Spring Ticket FAQ Accordion',
    description:
      'A kiln-green studio FAQ stage with tear-off ticket accordions, category pill filtering, damped-spring height, keyboard navigation and soft stamp-click sounds.',
  },
  faq: {
    copy,
    items,
  },
  chrome: {
    muteLabel: 'Mute stamp-click sounds',
    unmuteLabel: 'Unmute stamp-click sounds',
    controlsLabel: 'Controls',
    codeLabel: 'Code',
    audioOnLabel: 'Stamp-click sounds on',
    audioOffLabel: 'Stamp-click sounds off',
  },
  controls: {
    title: 'Ticket motion',
    description: 'Set how many tickets stay open and tune the spring weight.',
    closeLabel: 'Close controls',
    modeLabel: 'Open tickets',
    modeMultiLabel: 'Multi-open',
    modeSingleLabel: 'Single-open',
    modeMultiDescription: 'Several kiln tickets can stay pulled open together.',
    modeSingleDescription: 'Pulling one ticket slides the previous one shut. Bulk pull is disabled.',
    presetLabel: 'Spring weight',
    presetPhysicsLabel: 'Stiffness / damping',
    presets: {
      silk: {
        label: 'Glide',
        physics: '240 / 26',
        note: 'Smooth paper unroll with a soft landing.',
      },
      snappy: {
        label: 'Crisp',
        physics: '380 / 32',
        note: 'Quick pull with an immediate settle.',
      },
      editorial: {
        label: 'Weighted',
        physics: '150 / 22',
        note: 'Heavy card stock with a slow lift.',
      },
    },
    resetLabel: 'Reset tickets',
  },
  code: {
    kicker: 'Standalone TSX',
    title: 'TicketFaqAccordion.tsx',
    description:
      'Self-contained spring accordion with category pill filtering, stub ticket rows and stamp-click audio.',
    closeLabel: 'Close code drawer',
    stackLabel: 'React 19 · Tailwind CSS 4 · lucide-react',
    copyLabel: 'Copy TSX',
    copiedLabel: 'Copied TSX',
    copyErrorLabel: 'Copy unavailable',
    codeLabel: 'TypeScript source code for TicketFaqAccordion',
  },
};

export type ChromeCopy = typeof content.chrome;
export type ControlsCopy = typeof content.controls;
export type CodeCopy = typeof content.code;
