/** A fake audio engine that records every sound, so timing is tested without sound (Section 8.1). */
import type { AudioChannel, AudioEngine, NoiseSpec, ToneSpec } from '../core/plugin';

export interface RecordedSound {
  readonly channel: string;
  readonly kind: 'tone' | 'noise';
  readonly spec: ToneSpec | NoiseSpec;
  cancelled: boolean;
}

export function createFakeAudioEngine(
  now: () => number = () => 0,
): AudioEngine & { sounds: RecordedSound[] } {
  const sounds: RecordedSound[] = [];
  const channels = new Map<string, AudioChannel>();
  return {
    sounds,
    now,
    latency: 0,
    channel(id) {
      let ch = channels.get(id);
      if (!ch) {
        ch = { id, volume: 0.8, muted: false };
        channels.set(id, ch);
      }
      return ch;
    },
    tone: (ch, spec) => void sounds.push({ channel: ch.id, kind: 'tone', spec, cancelled: false }),
    noise: (ch, spec) =>
      void sounds.push({ channel: ch.id, kind: 'noise', spec, cancelled: false }),
    cancelAfter(ch, at) {
      for (const s of sounds) if (s.channel === ch.id && s.spec.at >= at - 1e-6) s.cancelled = true;
    },
  };
}
