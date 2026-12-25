import { memo, useEffect, useState } from 'react';
import type { PlateId } from '../types/compare';
import { PlateArtwork } from './CompareArtworks';

/**
 * Renders one side (Before or After) of the active artwork pair and crossfades
 * smoothly to a newly selected plate over 260 ms, preserving every pixel of
 * alignment with its sibling side. Memoized so split changes never re-render it.
 */
export const CompareArtworkPair = memo(function CompareArtworkPair({
  activePlate,
  side,
}: {
  activePlate: PlateId;
  side: 'before' | 'after';
}) {
  const [previousPlate, setPreviousPlate] = useState<PlateId | null>(null);
  const [lastPlate, setLastPlate] = useState<PlateId>(activePlate);

  if (activePlate !== lastPlate) {
    setLastPlate(activePlate);
    setPreviousPlate(lastPlate);
  }

  useEffect(() => {
    if (previousPlate === null) return undefined;
    const timer = window.setTimeout(() => setPreviousPlate(null), 280);
    return () => window.clearTimeout(timer);
  }, [previousPlate]);

  return (
    <div className="relative h-full w-full">
      {previousPlate !== null ? (
        <div className="absolute inset-0">
          <PlateArtwork plate={previousPlate} side={side} />
        </div>
      ) : null}
      <div key={activePlate} className="animate-plate-crossfade absolute inset-0">
        <PlateArtwork plate={activePlate} side={side} />
      </div>
    </div>
  );
});
