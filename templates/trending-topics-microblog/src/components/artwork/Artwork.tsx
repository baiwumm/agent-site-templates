import type { ArtworkId, ArtworkCrop } from '../../content';
import { StarterShelf } from './StarterShelf';
import { OvenMap } from './OvenMap';
import { NightBake } from './NightBake';
import { FermentBench } from './FermentBench';

type Props = {
  id: ArtworkId;
  crop?: ArtworkCrop;
  alt?: string;
  className?: string;
};

const SCENES = {
  'starter-shelf': StarterShelf,
  'oven-map': OvenMap,
  'night-bake': NightBake,
  'ferment-bench': FermentBench,
} as const;

/** Dispatch a seeded artwork id to its code-drawn scene. */
export function Artwork({ id, crop, alt, className }: Props) {
  const Scene = SCENES[id];
  return <Scene crop={crop} alt={alt} className={className} />;
}
