/**
 * Procedural Web Audio vernier ticks and archival plate clicks.
 *
 * Strict gesture-gating contract:
 * - The AudioContext is created or resumed ONLY inside `unlock()`, which callers
 *   invoke from trusted pointer/keyboard user-gesture handlers.
 * - Playback methods (`tick`, `plateClick`) never construct an AudioContext and
 *   never call `resume()` on their own; they are silent until `unlock()` has run.
 * - Zero external audio files or network requests; every sound is synthesized.
 */
export class CompareAudioEngine {
  private context: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private lastTickTime = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  get isMuted(): boolean {
    return this.muted;
  }

  get isUnlocked(): boolean {
    return this.context !== null && this.context.state === 'running';
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  /**
   * Call ONLY inside a direct user gesture handler (pointerdown / keydown / click
   * of a sound or slider control). Safe to call repeatedly.
   */
  unlock(): void {
    if (typeof window === 'undefined') return;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;

    if (!this.context) {
      try {
        this.context = new AudioCtor();
      } catch {
        this.context = null;
        return;
      }
      this.noiseBuffer = this.createNoiseBuffer(this.context);
    }

    if (this.context.state === 'suspended') {
      void this.context.resume().catch(() => {});
    }
  }

  /**
   * Whisper-soft mechanical vernier detent tick. At exact 50% (`isCenter`), plays
   * a slightly warmer, rounder precision detent. Rate-limited to 26 ms intervals.
   */
  tick(isCenter = false, options: { reducedMotion?: boolean } = {}): void {
    if (this.muted) return;
    if (options.reducedMotion) return;

    const ctx = this.context;
    const noise = this.noiseBuffer;
    if (!ctx || !noise || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    if (now - this.lastTickTime < 0.026) return;
    this.lastTickTime = now;

    const duration = isCenter ? 0.034 : 0.022;
    const peak = isCenter ? 0.048 : 0.034;

    // Filtered noise transient: the crisp mechanical escapement click.
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noise;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isCenter ? 2350 : 3650, now);
    filter.Q.setValueAtTime(isCenter ? 2.6 : 3.8, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(peak, now + 0.0012);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + duration + 0.005);

    // Tiny tonal body gives the click tactile weight; warmer at 50% center.
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(isCenter ? 1120 : 1780, now);
    body.frequency.exponentialRampToValueAtTime(isCenter ? 720 : 1180, now + duration);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(isCenter ? 0.022 : 0.013, now + 0.0015);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.15);

    body.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(now);
    body.stop(now + duration * 1.2);
  }

  /** Soft archival relay/paper click when switching artwork plates. */
  plateClick(): void {
    if (this.muted) return;
    const ctx = this.context;
    const noise = this.noiseBuffer;
    if (!ctx || !noise || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.setValueAtTime(0.9, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.055, now + 0.002);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    noiseSource.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSource.start(now);
    noiseSource.stop(now + 0.055);

    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(360, now);
    thump.frequency.exponentialRampToValueAtTime(150, now + 0.055);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(0.042, now + 0.003);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.07);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Deterministic PRNG so the transient character is stable across sessions.
    let seed = 1837;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 0xffffffff) * 2 - 1;
    }
    return buffer;
  }
}

let sharedEngine: CompareAudioEngine | null = null;

export function getCompareAudio(): CompareAudioEngine {
  if (!sharedEngine) {
    sharedEngine = new CompareAudioEngine(false);
  }
  return sharedEngine;
}
