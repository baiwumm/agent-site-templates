import { useCallback, useLayoutEffect, useRef } from 'react';

type Position = { x: number; y: number };

/**
 * FLIP reordering for the trend rows: when list order changes, each row animates from
 * its previous position over 260ms. Pass the array identity that changes on reorder.
 */
export function useFlipList(enabled: boolean, orderKey: string) {
  const nodes = useRef(new Map<string, HTMLElement>());
  const previous = useRef(new Map<string, Position>());

  useLayoutEffect(() => {
    const current = new Map<string, Position>();
    for (const [key, node] of nodes.current) {
      // display:none rows (filtered out) have no measurable slot on either side.
      if (node.offsetWidth === 0 && node.offsetHeight === 0) continue;
      const rect = node.getBoundingClientRect();
      current.set(key, { x: rect.left, y: rect.top });
    }

    if (enabled) {
      for (const [key, node] of nodes.current) {
        const before = previous.current.get(key);
        const after = current.get(key);
        if (!before || !after) continue;
        const dx = before.x - after.x;
        const dy = before.y - after.y;
        if (dx === 0 && dy === 0) continue;

        node.style.transition = 'none';
        node.style.transform = `translate(${dx}px, ${dy}px)`;
        // Force a style flush so the move back to rest animates.
        void node.offsetHeight;
        node.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
        node.style.transform = '';
        const nodeToClean = node;
        window.setTimeout(() => {
          nodeToClean.style.transition = '';
        }, 280);
      }
    }

    previous.current = current;
  }, [orderKey, enabled]);

  const refFor = useCallback((key: string) => {
    return (node: HTMLElement | null) => {
      if (node) nodes.current.set(key, node);
      else nodes.current.delete(key);
    };
  }, []);

  return refFor;
}
