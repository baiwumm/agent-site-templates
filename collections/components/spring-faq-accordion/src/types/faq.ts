export type SpringPreset = 'silk' | 'snappy' | 'editorial';

export type ExpansionMode = 'multi' | 'single';

export interface FaqItem {
  id: string;
  /** Printed stub code on the tear-off ticket, e.g. "K-01". */
  ticketCode: string;
  /** Category slug used by the filter pills. */
  category: string;
  categoryLabel: string;
  question: string;
  answer: string;
  /** Short kiln note shown in the spec card beside an open answer. */
  specLabel: string;
  specValue: string;
}

export interface FaqCategory {
  id: string;
  label: string;
}

export interface FaqCopy {
  eyebrow: string;
  studioBadge: string;
  heading: string;
  subheading: string;
  allCategoriesLabel: string;
  categories: FaqCategory[];
  expandAll: string;
  collapseAll: string;
  singleModeHint: string;
  countTemplate: string;
  noMatches: string;
  emptyTitle: string;
  emptyBody: string;
  emptyAction: string;
}
