import type { ArtworkId, ArtworkCrop } from '../../content';
import { KingfisherPerch } from './KingfisherPerch';
import { DawnCanopy } from './DawnCanopy';
import { EstuaryWaders } from './EstuaryWaders';
import { MigrationSky } from './MigrationSky';

type Props = {
  id: ArtworkId;
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

export const ARTWORK_META: Record<ArtworkId, { plate: string; latin: string; common: string }> = {
  'kingfisher-perch': { plate: '01', latin: 'Alcedo atthis', common: 'Common Kingfisher' },
  'dawn-canopy': { plate: '02', latin: 'Parus major', common: 'Great Tit · Oak Canopy' },
  'estuary-waders': { plate: '03', latin: 'Numenius arquata', common: 'Eurasian Curlew' },
  'migration-sky': { plate: '04', latin: 'Anser albifrons', common: 'Goose Passage · Night Sky' },
};

const SCENES = {
  'kingfisher-perch': KingfisherPerch,
  'dawn-canopy': DawnCanopy,
  'estuary-waders': EstuaryWaders,
  'migration-sky': MigrationSky,
} as const;

/** Dispatch a seeded artwork id to its code-drawn naturalist scene. */
export function Artwork({ id, crop, alt, className }: Props) {
  const Scene = SCENES[id];
  return <Scene crop={crop} alt={alt} className={className} />;
}
