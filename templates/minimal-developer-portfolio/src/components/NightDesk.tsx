import { nightDesk } from '../content'
import { NightArt } from './NightArt'

/** Full-column-width visual between Projects and Writing: 16:9, square
    corners, 1px rule border, mono caption underneath. */
export function NightDesk() {
  return (
    <figure className="mt-16">
      <div className="border border-rule">
        <NightArt alt={nightDesk.alt} />
      </div>
      <figcaption className="mt-6 font-mono text-[12px] text-soft">
        {nightDesk.caption}
      </figcaption>
    </figure>
  )
}
