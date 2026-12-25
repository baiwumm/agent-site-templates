import { matrixCopy, type MatrixFilter } from '../content';
import { contrastRatio, grade, type Grade } from '../lib/color/contrast';
import { cn, formatRatio } from '../lib/format';
import { inkFor, labelOf, MATRIX_KEYS, type Palette, type Pair } from '../lib/palette';
import type { ViewModel } from '../lib/view';
import { card, Segmented, SectionTitle } from './ui';

interface ContrastMatrixProps {
  palette: Palette;
  view: ViewModel;
  pinned: Pair;
  onPin: (pair: Pair) => void;
  filter: MatrixFilter;
  onFilter: (filter: MatrixFilter) => void;
}

const GRADE_TEXT: Record<Grade, string> = { aaa: 'AAA', aa: 'AA', fail: 'fails AA' };

/**
 * Every foreground step against every background step. Each cell is the pair
 * itself — text colour on background colour — with the WCAG 2.1 ratio printed
 * in it and a status bar underneath. Ratios are always the true ones; only the
 * rendering goes through the colour-vision simulation.
 */
export function ContrastMatrix({ palette, view, pinned, onPin, filter, onFilter }: ContrastMatrixProps) {
  const pairs = MATRIX_KEYS.flatMap((fg) =>
    MATRIX_KEYS.filter((bg) => bg !== fg).map((bg) => ({ fg, bg })),
  );
  const counts = pairs.reduce(
    (tally, pair) => {
      const level = grade(contrastRatio(palette.swatches[pair.fg].luminance, palette.swatches[pair.bg].luminance));
      if (level === 'aaa') tally.aaa += 1;
      if (level !== 'fail') tally.aa += 1;
      return tally;
    },
    { aa: 0, aaa: 0 },
  );

  return (
    <div className={cn(card, 'min-w-0')}>
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-hairline px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <SectionTitle index="04" id="matrix-title">
            {matrixCopy.title}
          </SectionTitle>
          <p className="hidden font-mono text-[11px] text-muted min-[1550px]:inline">
            {matrixCopy.formula}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-(--sim-pass-soft) px-1.5 py-1 font-mono text-[10px] font-semibold text-(--sim-pass)">
            AA+ {counts.aa}/{pairs.length}
          </span>
          <span className="rounded-sm bg-(--sim-pass-soft) px-1.5 py-1 font-mono text-[10px] font-semibold text-(--sim-pass)">
            AAA {counts.aaa}/{pairs.length}
          </span>
          <div className="scroll max-w-full overflow-x-auto">
            <Segmented
              label="Filter pairs"
              options={matrixCopy.filters}
              value={filter}
              onChange={onFilter}
            />
          </div>
        </div>
      </header>

      {/* `relative` anchors the table's sr-only caption inside the scroller */}
      <div className="scroll relative overflow-x-auto p-2 sm:p-3">
        <table className="w-full min-w-[52rem] table-fixed border-separate border-spacing-1">
          <caption className="sr-only">{matrixCopy.axis}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-12 align-bottom">
                <span className="sr-only">{matrixCopy.axis}</span>
                <span aria-hidden="true" className="block text-right font-mono text-[9px] leading-tight text-faint">
                  fg ↓<br />bg →
                </span>
              </th>
              {MATRIX_KEYS.map((key) => (
                <th key={key} scope="col" className="pb-1.5 text-center">
                  <span className="block font-mono text-[10px] font-medium text-muted">{labelOf(key)}</span>
                  <span
                    className="mx-auto mt-1 block h-1 w-7 rounded-full ring-1 ring-black/10"
                    style={{ background: view.swatches[key].hex }}
                    aria-hidden="true"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MATRIX_KEYS.map((fg) => (
              <tr key={fg}>
                <th scope="row" className="pr-2 text-right">
                  <span
                    className="mr-1.5 inline-block size-2.5 rounded-[2px] align-middle ring-1 ring-black/10"
                    style={{ background: view.swatches[fg].hex }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] font-medium text-muted">{labelOf(fg)}</span>
                </th>
                {MATRIX_KEYS.map((bg) => {
                  const ratio = contrastRatio(palette.swatches[fg].luminance, palette.swatches[bg].luminance);
                  const level = grade(ratio);
                  const self = fg === bg;
                  const dimmed =
                    filter === 'aa' ? level === 'fail' : filter === 'aaa' ? level !== 'aaa' : false;
                  const isPinned = pinned.fg === fg && pinned.bg === bg;
                  // The pair is shown as-is, but a number nobody could read helps nobody:
                  // below 3:1 it switches to the neutral that reads on the background.
                  const color =
                    ratio >= 3 ? view.swatches[fg].hex : inkFor(view.swatches[bg].luminance);

                  return (
                    <td key={bg} className="p-0">
                      <button
                        type="button"
                        onClick={() => onPin({ fg, bg })}
                        aria-pressed={isPinned}
                        aria-label={`${labelOf(fg)} on ${labelOf(bg)}: ${ratio.toFixed(2)} to 1, ${
                          self ? matrixCopy.self : GRADE_TEXT[level]
                        }`}
                        className={cn(
                          'relative block h-9.5 w-full cursor-pointer rounded-sm font-mono text-[11px] tabular-nums transition-[opacity,box-shadow] duration-150',
                          'hover:z-10 hover:shadow-[inset_0_0_0_2px_var(--color-ink)]',
                          isPinned && 'z-10 shadow-[inset_0_0_0_2px_var(--color-ink)]',
                          dimmed && 'opacity-25 hover:opacity-60',
                        )}
                        style={{ backgroundColor: view.swatches[bg].hex, color: self ? 'var(--color-muted)' : color }}
                      >
                        <span className={cn(self && 'opacity-70')}>{self ? '—' : formatRatio(ratio)}</span>
                        {!self && (
                          <span
                            className="absolute inset-x-1 bottom-1 h-0.5 rounded-full"
                            style={
                              level === 'aa'
                                ? { background: 'var(--sim-pass)', opacity: 0.45 }
                                : { background: level === 'aaa' ? 'var(--sim-pass)' : 'var(--sim-fail)' }
                            }
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
