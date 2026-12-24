export type SpringPreset = 'silk' | 'snappy' | 'editorial';

export type ExpansionMode = 'multi' | 'single';

export interface FaqItem {
  id: string;
  indexLabel: string;
  categoryTag: string;
  question: string;
  answer: string;
  keywords: string[];
}

export interface FaqCopy {
  heading: string;
  subheading: string;
  filterPlaceholder: string;
  filterLabel: string;
  clearFilterLabel: string;
  emptyTitle: string;
  emptyBody: string;
  emptyAction: string;
  expandAll: string;
  collapseAll: string;
  expandOne: string;
  collapseOne: string;
  singleModeHint: string;
  countTemplate: string;
  noMatches: string;
}
