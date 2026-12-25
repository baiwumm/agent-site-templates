type AudioContextConstructor = new () => AudioContext;

interface ActiveSound {
  oscillator: OscillatorNode;
  envelope: GainNode;
}

interface ToneOptions {
  start: number;
  duration: number;
  frequency: number;
  endFrequency?: number;
  volume: number;
  type: OscillatorType;
}

let audioContext: AudioContext | null = null;
let soundEnabled = false;
const activeSounds = new Set<ActiveSound>();

function getAudioContextConstructor(): AudioContextConstructor | undefined {
  if (typeof window === 'undefined') return undefined;

  const audioWindow = window as typeof window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };

  return audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (audioContext?.state === 'closed') audioContext = null;
  if (audioContext) return audioContext;

  const Context = getAudioContextConstructor();
  if (!Context) return null;

  try {
    audioContext = new Context();
  } catch {
    // Construction can be denied by browser policy or missing audio hardware.
    audioContext = null;
  }

  return audioContext;
}

function disposeSound(sound: ActiveSound): void {
  activeSounds.delete(sound);
  sound.oscillator.onended = null;
  sound.oscillator.disconnect();
  sound.envelope.disconnect();
}

function stopActiveSounds(): void {
  for (const sound of activeSounds) {
    try {
      sound.oscillator.stop();
    } catch {
      // The source may already have stopped.
    }
    disposeSound(sound);
  }
}

function scheduleTone(context: AudioContext, options: ToneOptions): void {
  const { start, duration, frequency, endFrequency, volume, type } = options;
  const end = start + duration;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency && endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
  }

  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(volume, start + Math.min(0.006, duration / 3));
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(envelope);
  envelope.connect(context.destination);

  const sound = { oscillator, envelope };
  activeSounds.add(sound);
  oscillator.onended = () => disposeSound(sound);
  oscillator.start(start);
  oscillator.stop(end + 0.01);
}

/** Call directly from a user gesture. No AudioContext is created on import. */
export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;

  if (!enabled) {
    stopActiveSounds();
    return;
  }

  const context = getOrCreateAudioContext();
  if (!context || context.state !== 'suspended') return;

  try {
    // A rejected resume leaves audio silent without surfacing an async error.
    void context.resume().catch(() => undefined);
  } catch {
    // Older implementations can throw synchronously when audio is unavailable.
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function playSound(kind: 'click' | 'pop' | 'tick' | 'success'): void {
  const context = audioContext;
  if (!soundEnabled || !context || context.state !== 'running') return;

  const start = context.currentTime + 0.003;

  switch (kind) {
    case 'click':
      scheduleTone(context, {
        start,
        duration: 0.045,
        frequency: 740,
        endFrequency: 420,
        volume: 0.035,
        type: 'triangle',
      });
      break;
    case 'pop':
      scheduleTone(context, {
        start,
        duration: 0.1,
        frequency: 220,
        endFrequency: 90,
        volume: 0.05,
        type: 'sine',
      });
      break;
    case 'tick':
      scheduleTone(context, {
        start,
        duration: 0.025,
        frequency: 1500,
        endFrequency: 1100,
        volume: 0.018,
        type: 'square',
      });
      break;
    case 'success':
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        scheduleTone(context, {
          start: start + index * 0.075,
          duration: 0.12 + index * 0.02,
          frequency,
          volume: 0.032,
          type: 'sine',
        });
      });
      break;
  }
}
