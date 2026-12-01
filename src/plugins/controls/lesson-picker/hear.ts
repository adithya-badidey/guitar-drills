import type { DrillView } from '../../../core/events';
import type { Meter, Swing } from '../../../core/model';

/** Plain-language lines about what the backing plays for a drill, worked out from the drill itself. */
export function whatYouHear(view: DrillView): string[] {
  const genre = String(view.values['rhythm.genre'] ?? 'none');
  const tempo = view.values['rhythm.tempo'] as number | undefined;
  const meter = view.values['rhythm.meter'] as Meter | undefined;
  const swing = view.values['rhythm.swing'] as Swing | undefined;
  const drums = genre !== 'none' && view.backing !== 'none';
  const lines: string[] = [];

  const parts: Record<string, string> = {
    drone: 'A drone: a sustained pad on the key, root loudest, then the 5th, 3rd and 7th.',
    chords: 'Chords comping the progression, with a bass line under them.',
    'chords and drone': 'Chords comping the progression over a drone, with a bass line.',
    'bass and drums':
      'Bass and drums only, no chords: the harmony is yours to supply, so every note you choose is heard clearly.',
    'drums only':
      'Drums only: no harmony at all, so you have to hear the chords in your own playing.',
    none: 'Nothing but the click and cues, if they’re on.',
  };
  lines.push(parts[view.backing] ?? `Backing: ${view.backing}.`);

  if (view.chords.length) {
    const beats = meter?.beats ?? 4;
    const lengths = new Set(view.chords.map((c) => c.beats));
    const each =
      lengths.size === 1
        ? (() => {
            const b = [...lengths][0]!;
            return b % beats === 0
              ? ` (${b / beats === 1 ? 'a bar' : `${b / beats} bars`} each)`
              : ` (${b} beats each)`;
          })()
        : '';
    const shown = view.chords
      .slice(0, 16)
      .map((c) => c.chord.symbol)
      .join(' – ');
    lines.push(
      `The chords: ${shown}${view.chords.length > 16 ? ' …' : ''}${each}, round and round.`,
    );
  }

  if (drums) {
    const feel =
      !swing || swing.amount <= 0.5
        ? 'straight'
        : `swung ${swing.unit}ths (${Math.round(swing.amount * 100)}%)`;
    const time = meter
      ? meter.beats === 4
        ? '4/4'
        : `${meter.beats} beats a bar, grouped ${meter.groups.join('+')}`
      : '';
    lines.push(`Drums play ${genre} at ${tempo ?? '?'} bpm in ${time}, ${feel}.`);
  } else if (tempo) {
    lines.push(`No drums. The click, if it’s on, keeps ${tempo} bpm.`);
  }
  return lines;
}
