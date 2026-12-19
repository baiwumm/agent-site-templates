import { useRef, useState } from 'react';
import { GripVertical, MousePointer2, Sparkles } from 'lucide-react';
import { content } from '../content';
import { playSound } from '../sound';

export default function SkillPlayground() {
  const [items, setItems] = useState([...content.skills.items]);
  const [dragging, setDragging] = useState<number | null>(null);
  const didDrag = useRef(false);

  const moveItem = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0) return;
    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    playSound('tick');
  };

  const prioritize = (index: number) => {
    if (didDrag.current) {
      didDrag.current = false;
      return;
    }
    if (index !== 0) {
      moveItem(index, 0);
      playSound('pop');
    } else {
      playSound('click');
    }
  };

  return (
    <div className="mt-6">
      <div className="flex min-h-[174px] flex-wrap content-start gap-2.5" aria-label={content.skills.title}>
        {items.map((item, index) => (
          <button
            key={item.name}
            type="button"
            draggable
            onDragStart={(event) => {
              didDrag.current = true;
              setDragging(index);
              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData('text/plain', item.name);
            }}
            onDragEnd={() => {
              setDragging(null);
              window.setTimeout(() => { didDrag.current = false; }, 0);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (dragging !== null) moveItem(dragging, index);
              setDragging(null);
            }}
            onClick={() => prioritize(index)}
            onKeyDown={(event) => {
              if (!event.altKey) return;
              if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                moveItem(index, Math.max(0, index - 1));
              }
              if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                moveItem(index, Math.min(items.length - 1, index + 1));
              }
            }}
            aria-label={`${item.name}, priority ${index + 1}. Activate to prioritize.`}
            className={`group inline-flex cursor-grab select-none items-center gap-1.5 rounded-full border px-3.5 py-2.5 font-display text-[11px] font-bold shadow-[0_2px_0_rgba(20,22,27,0.07)] transition duration-200 hover:-translate-y-0.5 hover:rotate-[-1deg] hover:shadow-md active:cursor-grabbing active:scale-95 ${item.className} ${dragging === index ? 'scale-95 opacity-35' : 'opacity-100'}`}
          >
            <GripVertical size={12} className="opacity-35 transition group-hover:opacity-70" />
            {item.name}
            {index === 0 && <Sparkles size={11} className="ml-0.5" />}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 text-[10px] text-ink/60">
        <MousePointer2 size={12} />
        <span>{content.skills.hint}</span>
      </div>
      <div className="mt-5 flex items-start gap-3 rounded-control border border-dashed border-stone bg-canvas/70 p-3.5">
        <span className="rounded-full bg-tangerine px-2 py-1 font-mono text-[8px] font-medium tracking-widest text-ink">{content.skills.nowLabel}</span>
        <p className="text-[11px] leading-relaxed text-ink/60">{content.skills.nowText}</p>
      </div>
    </div>
  );
}
