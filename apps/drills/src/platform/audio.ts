/**
 * The one shared audio engine (D-5): one clock, a master volume, and a mixer
 * channel per sound module. Modules schedule sounds against its clock.
 */
import type {
  AudioChannel,
  AudioEngine,
  Envelope,
  Filter,
  NoiseSpec,
  ToneSpec,
} from '../core/plugin';

interface Scheduled {
  readonly start: number;
  readonly end: number;
  readonly source: AudioScheduledSourceNode;
  readonly gain: GainNode;
}

interface Channel extends AudioChannel {
  readonly node: GainNode;
  readonly sounds: Set<Scheduled>;
}

export interface BrowserAudioEngine extends AudioEngine {
  readonly context: AudioContext;
  /** browsers only allow sound to start from a key press or a tap (Section 6.1) */
  resume(): Promise<void>;
  readonly running: boolean;
  masterVolume: number;
}

const FADE = 0.03;
const SILENT = 0.0001;

export function createAudioEngine(): BrowserAudioEngine {
  const context = new AudioContext({ latencyHint: 'interactive' });
  const master = context.createGain();
  master.connect(context.destination);
  const channels = new Map<string, Channel>();

  const noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function channel(id: string): Channel {
    let found = channels.get(id);
    if (found) return found;
    const node = context.createGain();
    node.connect(master);
    let volume = 0.8;
    let muted = false;
    const apply = () => node.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.01);
    found = {
      id,
      node,
      sounds: new Set(),
      get volume() {
        return volume;
      },
      set volume(v: number) {
        volume = Math.max(0, Math.min(1, v));
        apply();
      },
      get muted() {
        return muted;
      },
      set muted(m: boolean) {
        muted = m;
        apply();
      },
    };
    apply();
    channels.set(id, found);
    return found;
  }

  function envelope(gain: GainNode, spec: Envelope): number {
    const attack = spec.attack ?? 0.002;
    const release = spec.release;
    const g = gain.gain;
    g.setValueAtTime(SILENT, spec.at);
    g.exponentialRampToValueAtTime(Math.max(SILENT, spec.gain), spec.at + attack);
    if (release === undefined) {
      g.exponentialRampToValueAtTime(SILENT, spec.at + spec.duration);
      return spec.at + spec.duration;
    }
    // Sustained: hold, then release.
    g.setValueAtTime(Math.max(SILENT, spec.gain), spec.at + Math.max(attack, spec.duration));
    g.exponentialRampToValueAtTime(SILENT, spec.at + Math.max(attack, spec.duration) + release);
    return spec.at + Math.max(attack, spec.duration) + release;
  }

  function filtered(input: AudioNode, filter: Filter | undefined): AudioNode {
    if (!filter) return input;
    const f = context.createBiquadFilter();
    f.type = filter.type;
    f.frequency.value = filter.frequency;
    if (filter.q !== undefined) f.Q.value = filter.q;
    input.connect(f);
    return f;
  }

  function play(
    ch: AudioChannel,
    source: AudioScheduledSourceNode,
    spec: Envelope,
    filter: Filter | undefined,
  ): void {
    const target = ch as Channel;
    const gain = context.createGain();
    const end = envelope(gain, spec);
    filtered(source, filter).connect(gain);
    gain.connect(target.node);
    source.start(Math.max(spec.at, context.currentTime));
    source.stop(end + 0.02);
    const entry: Scheduled = { start: spec.at, end, source, gain };
    target.sounds.add(entry);
    // Disconnect once played, so long sessions don't slowly use more memory (Section 8.3).
    source.onended = () => {
      target.sounds.delete(entry);
      gain.disconnect();
    };
  }

  return {
    context,
    now: () => context.currentTime,
    get latency() {
      return (context.outputLatency || 0) + (context.baseLatency || 0);
    },
    get running() {
      return context.state === 'running';
    },
    get masterVolume() {
      return master.gain.value;
    },
    set masterVolume(v: number) {
      master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), context.currentTime, 0.01);
    },
    resume: () => context.resume(),
    channel,
    tone(ch, spec: ToneSpec) {
      const osc = context.createOscillator();
      osc.type = spec.wave ?? 'sine';
      osc.frequency.setValueAtTime(spec.frequency, spec.at);
      if (spec.endFrequency !== undefined && spec.endFrequency !== spec.frequency) {
        osc.frequency.exponentialRampToValueAtTime(
          spec.endFrequency,
          spec.at + spec.duration * 0.4,
        );
      }
      play(ch, osc, spec, spec.filter);
    },
    noise(ch, spec: NoiseSpec) {
      const src = context.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      play(ch, src, spec, spec.filter);
    },
    cancelAfter(ch, at) {
      const target = ch as Channel;
      for (const sound of [...target.sounds]) {
        if (sound.start >= at - 1e-6) {
          sound.source.onended = null;
          try {
            sound.source.stop();
          } catch {
            // already stopped
          }
          sound.gain.disconnect();
          target.sounds.delete(sound);
        } else if (sound.end > at) {
          // Ringing: fade quickly so there are no clicks (Q-55).
          const g = sound.gain.gain;
          const from = Math.max(at, context.currentTime);
          g.cancelScheduledValues(from);
          g.setTargetAtTime(0, from, FADE / 3);
        }
      }
    },
  };
}
