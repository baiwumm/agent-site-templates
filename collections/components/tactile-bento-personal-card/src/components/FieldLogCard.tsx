import { useState } from 'react';
import { ChevronDown, Mic } from 'lucide-react';
import { content } from '../content';
import { playSound } from '../sound';

export default function FieldLogCard() {
  const [openId, setOpenId] = useState<string>(content.logs.items[0].id);

  const toggle = (id: string) => {
    playSound('click');
    setOpenId((current) => (current === id ? '' : id));
  };

  return (
    <div className="mt-4 flex flex-1 flex-col gap-2">
      {content.logs.items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${item.id}-panel`;
        return (
          <div
            key={item.id}
            className={`rounded-xl border transition-colors duration-200 ${
              isOpen ? 'border-moss/35 bg-[#F3F0E4]' : 'border-stone bg-canvas/50 hover:border-moss/30'
            }`}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left"
              >
                <span className="flex shrink-0 flex-col items-center rounded-md border border-moss/20 bg-white px-1.5 py-1 font-mono text-[8px] leading-tight font-bold text-moss">
                  <span>{item.date.split(' · ')[0]}</span>
                  <span>{item.date.split(' · ')[1]}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[12.5px] font-bold text-ink">{item.title}</span>
                  <span className="mt-0.5 block truncate font-mono text-[8.5px] text-ink/55">{item.location}</span>
                </span>
                <span className="shrink-0 font-mono text-[8.5px] text-ink/50">{item.duration}</span>
                <ChevronDown
                  size={13}
                  className={`shrink-0 text-moss transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <div className="px-3 pb-3 text-[10.5px] leading-relaxed text-ink/70">
                  <p>{item.note}</p>
                  <p className="mt-2 flex items-center gap-1.5 font-mono text-[8.5px] text-moss">
                    <Mic size={10} />
                    {item.rig} · {item.code}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
