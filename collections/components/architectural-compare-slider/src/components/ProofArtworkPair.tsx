import { memo, useEffect, useState } from 'react';
import type { PlateId } from '../types/compare';
import { PrintArtwork } from './PrintArtworks';

/**
 * Renders one side (Before or After) of the active proof plate pair and crossfades
 * over 260 ms while preserving exact divider position and pixel alignment.
 */
export const ProofArtworkPair = memo(function ProofArtworkPair({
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
          <PrintArtwork plate={previousPlate} side={side} />
        </div>
      ) : null}
      <div key={activePlate} className="animate-plate-crossfade absolute inset-0">
        <PrintArtwork plate={activePlate} side={side} />
      </div>
    </div>
  );
});
