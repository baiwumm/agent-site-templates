/**
 * Proof-free procedural nature soundscapes — 100% synthesized with Web Audio.
 *
 * Gesture-gating contract:
 * - `AudioContext` is constructed and resumed ONLY inside store actions
 *   (`toggleChannel`, `setLevel`, `applyMix`, `startMix`), which UI components
 *   invoke strictly from click, pointer or keyboard handlers.
 * - Zero audio files, zero network requests, zero localStorage.
 * - Ambient audio stops and disconnects on `stopAll()` or `dispose()`.
 */

export type SoundChannelId = 'rain' | 'creek' | 'crickets';

export type SoundMix = Record<SoundChannelId, number>;

export interface SoundscapeSnapshot {
  levels: SoundMix;
  anyPlaying: boolean;
  revision: number;
}

const DEFAULT_LEVELS: SoundMix = { rain: 0, creek: 0, crickets: 0 };
const CHANNEL_IDS: SoundChannelId[] = ['rain', 'creek', 'crickets'];
const HEADROOM: Record<SoundChannelId, number> = { rain: 0.52, creek: 0.46, crickets: 0.44 };

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}

function createPrng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Seamless looping noise buffer with exact circular crossfade on the seam. */
function createNoiseBuffer(ctx: AudioContext, seconds: number, kind: 'pink' | 'white', seed: number): AudioBuffer {
  const sr = ctx.sampleRate;
  const length = Math.floor(sr * seconds);
  const fade = Math.floor(sr * 0.35);
  const raw = new Float32Array(length + fade);
  const rng = createPrng(seed);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < raw.length; i++) {
    const white = rng() * 2 - 1;
    if (kind === 'pink') {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    } else {
      raw[i] = white * 0.42;
    }
  }

  const buffer = ctx.createBuffer(1, length, sr);
  const out = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) out[i] = raw[i];
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    out[i] = raw[length + i] * (1 - t) + raw[i] * t;
  }
  return buffer;
}

interface RunningChannel {
  gain: GainNode;
  stopNodes: () => void;
}

class SoundscapeEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;
  private cricketBus: GainNode | null = null;
  private running: Partial<Record<SoundChannelId, RunningChannel>> = {};
  private stopTimers: Partial<Record<SoundChannelId, number>> = {};
  private cricketTimer: number | null = null;
  private nextCricketTime = 0;
  private listeners = new Set<() => void>();
  private lastNonZero: SoundMix = { rain: 0.62, creek: 0.58, crickets: 0.55 };

  private snapshot: SoundscapeSnapshot = {
    levels: { ...DEFAULT_LEVELS },
    anyPlaying: false,
    revision: 0,
  };

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): SoundscapeSnapshot => this.snapshot;

  getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  private emit(levels: SoundMix): void {
    const next = { rain: clamp01(levels.rain), creek: clamp01(levels.creek), crickets: clamp01(levels.crickets) };
    const changed = CHANNEL_IDS.some((id) => Math.abs(next[id] - this.snapshot.levels[id]) > 0.0001);
    for (const id of CHANNEL_IDS) this.lastNonZero[id] = next[id] > 0.01 ? next[id] : this.lastNonZero[id];
    this.snapshot = {
      levels: next,
      anyPlaying: CHANNEL_IDS.some((id) => next[id] > 0.01),
      revision: changed ? this.snapshot.revision + 1 : this.snapshot.revision,
    };
    this.applyLevelsToAudio();
    this.listeners.forEach((listener) => listener());
  }

  private ensureAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;

    if (!this.context || this.context.state === 'closed') {
      try {
        this.context = new Ctor();
      } catch {
        this.context = null;
        return null;
      }
      const ctx = this.context;
      this.pinkBuffer = createNoiseBuffer(ctx, 8, 'pink', 101);
      this.whiteBuffer = createNoiseBuffer(ctx, 7, 'white', 202);

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.9;
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.2;

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;

      this.masterGain.connect(compressor);
      compressor.connect(this.analyser);
      this.analyser.connect(ctx.destination);
    }

    if (this.context.state === 'suspended') {
      void this.context.resume().catch(() => {});
    }
    return this.context;
  }

  private startLoop(ctx: AudioContext, buffer: AudioBuffer): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
  }

  private buildRain(ctx: AudioContext, channelGain: GainNode): () => void {
    const src = this.startLoop(ctx, this.pinkBuffer!);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 240;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;
    lp.Q.value = 0.6;
    const modGain = ctx.createGain();
    modGain.gain.value = 0.88;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.12;
    lfo.connect(lfoDepth);
    lfoDepth.connect(modGain.gain);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(modGain);
    modGain.connect(channelGain);
    src.start();
    lfo.start();

    return () => {
      try {
        src.stop();
        lfo.stop();
      } catch {
        // Already stopped.
      }
      src.disconnect();
      hp.disconnect();
      lp.disconnect();
      modGain.disconnect();
      lfo.disconnect();
      lfoDepth.disconnect();
    };
  }

  private buildCreek(ctx: AudioContext, channelGain: GainNode): () => void {
    const src = this.startLoop(ctx, this.whiteBuffer!);
    const makeBranch = (freq: number, q: number, baseGain: number, lfoRate: number, lfoDepthHz: number, modDepth: number) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = baseGain;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = lfoRate;
      const lfoFreqGain = ctx.createGain();
      lfoFreqGain.gain.value = lfoDepthHz;
      lfo.connect(lfoFreqGain);
      lfoFreqGain.connect(bp.frequency);

      const gLfo = ctx.createOscillator();
      gLfo.frequency.value = lfoRate * 1.37;
      const gDepth = ctx.createGain();
      gDepth.gain.value = modDepth;
      gLfo.connect(gDepth);
      gDepth.connect(g.gain);

      src.connect(bp);
      bp.connect(g);
      g.connect(channelGain);
      lfo.start();
      gLfo.start();
      return { bp, g, lfo, lfoFreqGain, gLfo, gDepth };
    };

    const a = makeBranch(540, 1.6, 0.62, 0.17, 190, 0.14);
    const b = makeBranch(1320, 2.4, 0.4, 0.29, 340, 0.12);
    src.start();

    return () => {
      try {
        src.stop();
        a.lfo.stop();
        a.gLfo.stop();
        b.lfo.stop();
        b.gLfo.stop();
      } catch {
        // Already stopped.
      }
      src.disconnect();
      for (const br of [a, b]) {
        br.bp.disconnect();
        br.g.disconnect();
        br.lfo.disconnect();
        br.lfoFreqGain.disconnect();
        br.gLfo.disconnect();
        br.gDepth.disconnect();
      }
    };
  }

  private scheduleCricketCluster(time: number, baseFreq: number, panValue: number, pulses: number): void {
    const ctx = this.context;
    if (!ctx || !this.cricketBus) return;
    const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const bus = ctx.createGain();
    bus.gain.value = 1;
    if (pan) {
      pan.pan.value = panValue;
      bus.connect(pan);
      pan.connect(this.cricketBus);
    } else {
      bus.connect(this.cricketBus);
    }

    for (let i = 0; i < pulses; i++) {
      const t0 = time + i * 0.043;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t0);
      osc.frequency.linearRampToValueAtTime(baseFreq * 1.03, t0 + 0.022);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.2, t0 + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.027);
      osc.connect(env);
      env.connect(bus);
      osc.onended = () => {
        osc.disconnect();
        env.disconnect();
      };
      osc.start(t0);
      osc.stop(t0 + 0.03);
    }

    window.setTimeout(() => {
      bus.disconnect();
      pan?.disconnect();
    }, Math.max(0, (time - ctx.currentTime) * 1000) + 700);
  }

  private runCricketScheduler(): void {
    const ctx = this.context;
    if (!ctx) return;
    const tick = () => {
      if (!ctx || this.cricketTimer === null) return;
      const now = ctx.currentTime;
      if (this.nextCricketTime < now) this.nextCricketTime = now + 0.05;
      while (this.nextCricketTime < now + 0.35) {
        const baseFreq = 4150 + Math.sin(this.nextCricketTime * 3.1) * 180;
        const pan = Math.sin(this.nextCricketTime * 1.7) * 0.55;
        this.scheduleCricketCluster(this.nextCricketTime, baseFreq, pan, 3);
        if (((this.nextCricketTime * 10) | 0) % 3 === 0) {
          this.scheduleCricketCluster(this.nextCricketTime + 0.34, baseFreq * 0.97, -pan, 2);
        }
        this.nextCricketTime += 1.32;
      }
    };
    this.nextCricketTime = ctx.currentTime + 0.08;
    tick();
    this.cricketTimer = window.setInterval(tick, 120);
  }

  private stopCricketScheduler(): void {
    if (this.cricketTimer !== null) {
      window.clearInterval(this.cricketTimer);
      this.cricketTimer = null;
    }
  }

  private startChannelNodes(ctx: AudioContext, id: SoundChannelId): RunningChannel {
    const channelGain = ctx.createGain();
    channelGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    channelGain.connect(this.masterGain!);

    let stopNodes: () => void;
    if (id === 'rain') {
      stopNodes = this.buildRain(ctx, channelGain);
    } else if (id === 'creek') {
      stopNodes = this.buildCreek(ctx, channelGain);
    } else {
      if (!this.cricketBus) {
        this.cricketBus = ctx.createGain();
        this.cricketBus.gain.value = 1;
        this.cricketBus.connect(channelGain);
      } else {
        this.cricketBus.disconnect();
        this.cricketBus.connect(channelGain);
      }
      this.runCricketScheduler();
      stopNodes = () => this.stopCricketScheduler();
    }

    return {
      gain: channelGain,
      stopNodes: () => {
        stopNodes();
        channelGain.disconnect();
      },
    };
  }

  private applyLevelsToAudio(): void {
    for (const id of CHANNEL_IDS) {
      const level = this.snapshot.levels[id];
      const targetGain = level > 0.005 ? level * level * HEADROOM[id] : 0;
      const current = this.running[id];

      if (targetGain <= 0.0001) {
        if (!current) continue;
        delete this.running[id];
        const nowTime = this.context?.currentTime ?? 0;
        current.gain.gain.cancelScheduledValues(nowTime);
        current.gain.gain.setTargetAtTime(0, nowTime, 0.045);
        if (this.stopTimers[id] !== undefined) window.clearTimeout(this.stopTimers[id]);
        this.stopTimers[id] = window.setTimeout(() => {
          current.stopNodes();
          delete this.stopTimers[id];
        }, 220);
      } else {
        const ctx = this.ensureAudio();
        if (!ctx || !this.masterGain) return;
        // If context was suspended by browser before gesture completes, resume on next gesture.
        if (this.stopTimers[id] !== undefined) {
          window.clearTimeout(this.stopTimers[id]);
          delete this.stopTimers[id];
        }
        let entry = this.running[id];
        if (!entry) {
          entry = this.startChannelNodes(ctx, id);
          this.running[id] = entry;
          entry.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.09);
        } else {
          entry.gain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.06);
        }
      }
    }
  }

  /** Call strictly inside a trusted user gesture handler. */
  toggleChannel(id: SoundChannelId): void {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    const isOn = this.snapshot.levels[id] > 0.01;
    const next = { ...this.snapshot.levels, [id]: isOn ? 0 : this.lastNonZero[id] || 0.6 };
    this.emit(next);
  }

  /** Call from fader input/change handler (user gesture). */
  setLevel(id: SoundChannelId, level01: number): void {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    this.emit({ ...this.snapshot.levels, [id]: clamp01(level01) });
  }

  /** Apply a location preset mix. Call from a button click handler. */
  applyMix(mix: SoundMix): void {
    const ctx = this.ensureAudio();
    if (!ctx) return;
    this.emit({ ...mix });
  }

  stopAll(): void {
    this.emit({ ...DEFAULT_LEVELS });
  }

  dispose(): void {
    for (const id of CHANNEL_IDS) {
      if (this.stopTimers[id] !== undefined) window.clearTimeout(this.stopTimers[id]);
      this.running[id]?.stopNodes();
      delete this.running[id];
    }
    this.stopCricketScheduler();
    if (this.context && this.context.state !== 'closed') {
      void this.context.close().catch(() => {});
    }
    this.context = null;
    this.masterGain = null;
    this.analyser = null;
    this.cricketBus = null;
    this.emit({ ...DEFAULT_LEVELS });
  }
}

export const soundscapeEngine = new SoundscapeEngine();
