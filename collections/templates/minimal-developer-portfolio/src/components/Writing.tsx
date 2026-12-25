import type { Post } from '../content'
import { writing } from '../content'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionLabel'

function PostRow({ post, index }: { post: Post; index: number }) {
  return (
    <Reveal delay={index * 0.04}>
      <a href={post.href} className="grid grid-cols-[1fr_auto] gap-x-6 py-7">
        <div>
          <h3 className="text-[17px] leading-snug font-medium text-ink">
            <span className="link-draw">{post.title}</span>
          </h3>
          <p className="mt-1.5 text-[14.5px] leading-[1.7] text-soft">
            {post.description}
          </p>
        </div>
        <span className="mt-1 font-mono text-[12px] whitespace-nowrap text-soft">
          {post.readTime}
        </span>
      </a>
    </Reveal>
  )
}

/** Three writing entries, no dates — title, one-liner, read time. */
export function Writing() {
  return (
    <section id={writing.id} className="mt-16 scroll-mt-20">
      <SectionLabel>{writing.label}</SectionLabel>
      <div className="mt-2 divide-y divide-rule">
        {writing.items.map((post, index) => (
          <PostRow key={post.title} post={post} index={index} />
        ))}
      </div>
    </section>
  )
}
