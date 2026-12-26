import { useEffect, useRef, useState } from 'react';
import { ImagePlus, PenLine, X } from 'lucide-react';
import {
  brand,
  composerCopy,
  featuredTopicId,
  topicById,
  topicByHashtag,
  youAccount,
  type Post,
} from '../content';
import { useStore } from '../store';
import { AbstractAvatar } from './artwork/AbstractAvatar';

const MAX_IMAGE_BYTES = 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

type Props = {
  /** Inserted into the textarea on mount (topic pages start with the hashtag). */
  initialText?: string;
  placeholder?: string;
  /** Topic page composer always attaches its topic in addition to typed hashtags. */
  defaultTopicId?: string;
};

function CharacterRing({ length, limit, warnAt }: { length: number; limit: number; warnAt: number }) {
  const over = length > limit;
  const warned = length >= warnAt;
  const progress = Math.min(length / limit, 1);
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const color = over ? 'text-amber-dark' : warned ? 'text-amber' : 'text-muted';

  return (
    <span className={`inline-flex items-center gap-2 ${color}`}>
      <svg viewBox="0 0 20 20" className="size-5 -rotate-90" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r={radius} fill="none" stroke="var(--color-line)" strokeWidth="2" />
        <circle
          cx="10"
          cy="10"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className="transition-[stroke-dashoffset] duration-150"
        />
      </svg>
      <span className="font-mono text-xs font-medium tabular-nums">{length}/{limit}</span>
    </span>
  );
}

/**
 * "Log a sighting" composer: local image picking through FileReader with a 1 MB size
 * guard, alt text, a 280-character ring, hashtag topic extraction, and local publishing.
 * Nothing is uploaded to a server.
 */
export function Composer({ initialText = '', placeholder, defaultTopicId }: Props) {
  const { addPost, pushToast, composerFocusTick } = useStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [body, setBody] = useState(initialText);
  const [image, setImage] = useState<string | null>(null);
  const [altText, setAltText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (composerFocusTick > 0) textareaRef.current?.focus();
  }, [composerFocusTick]);

  const limit = composerCopy.limit;
  const overLimit = body.length > limit;
  const canPost = (body.trim().length > 0 || image !== null) && !overLimit;

  const pickImage = () => fileRef.current?.click();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError(composerCopy.typeError);
      pushToast(composerCopy.typeError);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(composerCopy.tooLargeError);
      pushToast(composerCopy.tooLargeError);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError(null);
      setImage(typeof reader.result === 'string' ? reader.result : null);
    };
    reader.onerror = () => {
      setError(composerCopy.typeError);
      pushToast(composerCopy.typeError);
    };
    reader.readAsDataURL(file);
  };

  const insertFeaturedHashtag = () => {
    const topic = topicById(featuredTopicId);
    if (!topic) return;
    const snippet = body.includes(topic.hashtag) ? '' : `${body && !body.endsWith(' ') ? ' ' : ''}${topic.hashtag} `;
    if (!snippet) return;
    const input = textareaRef.current;
    if (!input) {
      setBody((current) => `${current}${current && !current.endsWith(' ') ? ' ' : ''}${topic.hashtag} `);
      return;
    }
    const start = input.selectionStart ?? body.length;
    const end = input.selectionEnd ?? body.length;
    const padded = body.length > 0 && body.slice(0, start).endsWith(' ') ? '' : ' ';
    const next = `${body.slice(0, start)}${padded}${topic.hashtag} ${body.slice(end)}`;
    setBody(next);
    requestAnimationFrame(() => {
      const caret = start + padded.length + topic.hashtag.length + 1;
      input.focus();
      input.setSelectionRange(caret, caret);
    });
  };

  const publish = () => {
    if (!canPost) return;
    const matchedTopics = new Set<string>();
    for (const raw of body.match(/#[A-Za-z]+/g) ?? []) {
      const topic = topicByHashtag(raw);
      if (topic) matchedTopics.add(topic.id);
    }
    if (defaultTopicId && topicById(defaultTopicId)) matchedTopics.add(defaultTopicId);

    const post: Post = {
      id: `u${Date.now()}`,
      authorHandle: youAccount.handle,
      body: body.trim(),
      topics: [...matchedTopics],
      likes: 0,
      reposts: 0,
      comments: 0,
      time: 'now',
      ageMinutes: 0,
      image: image ?? undefined,
      imageAltText: altText.trim() || undefined,
    };
    addPost(post);
    setBody(defaultTopicId ? initialText : '');
    setImage(null);
    setAltText('');
    setError(null);
    pushToast(composerCopy.publishToast);
  };

  return (
    <section
      aria-label="Log a sighting"
      className="rounded-2xl border border-line border-l-4 border-l-teal bg-surface p-4 transition-shadow duration-150 focus-within:border-teal/60 focus-within:ring-2 focus-within:ring-teal/20 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-dark">
          Log a sighting
        </span>
        <span className="font-mono text-[11px] text-muted">@{youAccount.handle}</span>
      </div>

      <div className="flex gap-3">
        <AbstractAvatar seed={youAccount.seed} size={40} className="mt-1 shrink-0" />
        <div className="min-w-0 flex-1">
          <label htmlFor="composer-text" className="sr-only">
            {placeholder ?? brand.composerPrompt}
          </label>
          <div className="rounded-xl border border-line bg-surface-soft px-3 py-2.5 transition-colors focus-within:border-teal/50 focus-within:bg-surface">
            <textarea
              ref={textareaRef}
              id="composer-text"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={placeholder ?? brand.composerPrompt}
              rows={3}
              className="min-h-20 w-full resize-none border-0 bg-transparent text-[15px] leading-relaxed text-ink placeholder:text-muted focus:outline-none"
            />
          </div>

          {image ? (
            <div className="mt-3">
              <div className="relative w-fit">
                <img
                  src={image}
                  alt={altText.trim() || 'Visitor-added local photo'}
                  className="h-27.5 w-40 rounded-xl border border-line object-cover"
                />
                <button
                  type="button"
                  className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-forest/80 text-surface hover:bg-forest"
                  aria-label={composerCopy.removeImage}
                  onClick={() => {
                    setImage(null);
                    setError(null);
                  }}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <label htmlFor="composer-alt" className="mt-2.5 block text-xs font-medium text-ink">
                {composerCopy.imageAltLabel}
              </label>
              <input
                id="composer-alt"
                type="text"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
                placeholder={composerCopy.imageAltPlaceholder}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-teal focus:outline-none"
              />
            </div>
          ) : null}

          {error ? (
            <p className="mt-2 text-sm font-medium text-amber-dark" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            className="flex h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-muted transition-colors hover:bg-sage/50 hover:text-ink"
            aria-label={composerCopy.image}
            onClick={pickImage}
          >
            <ImagePlus className="size-4.5 text-teal-dark" aria-hidden="true" />
            <span>{composerCopy.image}</span>
          </button>
          <button
            type="button"
            className="flex h-10 items-center rounded-xl px-2.5 font-mono text-xs font-medium text-teal-dark transition-colors hover:bg-sage/60"
            onClick={insertFeaturedHashtag}
          >
            {composerCopy.addFeatured}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            onChange={(event) => {
              onFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </div>

        <div className="flex items-center gap-3">
          <CharacterRing length={body.length} limit={limit} warnAt={composerCopy.warnAt} />
          <button
            type="button"
            onClick={publish}
            disabled={!canPost}
            className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              canPost ? 'bg-teal text-surface hover:bg-teal-dark' : 'cursor-not-allowed bg-sage text-muted'
            }`}
          >
            <PenLine className="size-4" aria-hidden="true" />
            {composerCopy.post}
          </button>
        </div>
      </div>
    </section>
  );
}
