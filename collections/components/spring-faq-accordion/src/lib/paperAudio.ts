export type PaperSound = 'expand' | 'collapse' | 'expandAll' | 'collapseAll';

interface AudioEngine {
  context: AudioContext;
  noise: AudioBuffer;
}

let engine: AudioEngine | null = null;

/**
 * Pink noise for the paper grain. A short looping buffer is enough because
 * every rustle reads a different offset.
 */
function createPinkNoise(context: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(context.sampleRate * 0.06));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
  }

  return buffer;
}

function getEngine(): AudioEngine | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!engine || engine.context.state === 'closed') {
      const context = new AudioContext();
      engine = { context, noise: createPinkNoise(context) };
    }
    return engine;
  } catch {
    return null;
  }
}

/**
 * Call from a user gesture to let the browser start audio. No sound is played
 * by this function, and nothing is constructed at import time.
 */
export function unlockPaperAudio(): void {
  const active = getEngine();
  if (!active) return;
  if (active.context.state === 'suspended') {
    void active.context.resume().catch(() => undefined);
  }
}

interface NoiseOptions {
  when: number;
  center: number;
  q?: number;
  peak: number;
  duration?: number;
}

function scheduleNoise(active: AudioEngine, options: NoiseOptions) {
  const { context, noise } = active;
  const { when, center, q = 1, peak, duration = 0.018 } = options;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();

  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(center, when);
  filter.Q.setValueAtTime(q, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.0017);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);

  const maxOffset = Math.max(0, noise.duration - duration - 0.002);
  source.start(when, Math.random() * maxOffset, duration + 0.003);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
}

interface TapOptions {
  when: number;
  frequency: number;
  peak: number;
  decay: number;
}

function scheduleTap(active: AudioEngine, options: TapOptions) {
  const { context } = active;
  const { when, frequency, peak, decay } = options;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, when);
  oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.94, when + decay);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.0025);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + decay);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(when);
  oscillator.stop(when + decay + 0.01);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

/**
 * Synthesize one archival paper interaction. Each sound begins with an 18ms
 * band-passed pink-noise grain and adds a quiet damped sine tap. Bulk actions
 * use two slightly different grains — a small double-leaf rustle.
 */
export function playPaperClick(sound: PaperSound = 'expand'): void {
  const active = getEngine();
  if (!active) return;
  const { context } = active;

  const perform = () => {
    const at = context.currentTime + 0.008;

    switch (sound) {
      case 'expand':
        scheduleNoise(active, { when: at, center: 2400, q: 0.95, peak: 0.032 });
        scheduleTap(active, { when: at + 0.001, frequency: 520, peak: 0.022, decay: 0.07 });
        break;
      case 'collapse':
        scheduleNoise(active, { when: at, center: 2100, q: 1.05, peak: 0.022 });
        scheduleTap(active, { when: at, frequency: 390, peak: 0.024, decay: 0.095 });
        break;
      case 'expandAll':
        scheduleNoise(active, { when: at, center: 2650, q: 1.05, peak: 0.026 });
        scheduleNoise(active, { when: at + 0.042, center: 3250, q: 1.15, peak: 0.018, duration: 0.016 });
        scheduleTap(active, { when: at + 0.002, frequency: 470, peak: 0.012, decay: 0.06 });
        break;
      case 'collapseAll':
        scheduleNoise(active, { when: at, center: 3000, q: 1.1, peak: 0.024 });
        scheduleNoise(active, { when: at + 0.048, center: 2350, q: 1, peak: 0.018, duration: 0.016 });
        scheduleTap(active, { when: at, frequency: 390, peak: 0.014, decay: 0.075 });
        break;
    }
  };

  if (context.state === 'running') {
    perform();
    return;
  }

  // Resume is allowed when this function is reached from an existing gesture.
  // The queued grains play as soon as the context leaves "suspended".
  void context
    .resume()
    .then(perform)
    .catch(() => undefined);
}
