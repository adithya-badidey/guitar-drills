<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { ChordView, DrillView, EventStream } from '../../../core/events';
  import { pitchClass } from '../../../core/theory';
  import { FRETS, OPEN_PC, STRINGS, WHOLE_NECK, type FretRange, type StringSet } from './neck';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let view = $state<DrillView | null>(null);
  let chord = $state<ChordView | null>(null);

  $effect(() => {
    const offs = [
      source.onTime(['drill'], (e) => {
        view = e.data.view;
        chord = null;
      }),
      source.onTime(['chord'], (e) => (chord = e.data.chord)),
    ];
    return () => offs.forEach((off) => off());
  });

  const strings = $derived((view?.values['guitar.strings'] as StringSet | undefined) ?? STRINGS);
  const range = $derived((view?.values['guitar.frets'] as FretRange | undefined) ?? WHOLE_NECK);
  // A chord's own scale, when the lesson names one, replaces the drill's (Q-23).
  const names = $derived(
    new Map((chord?.scale ?? view?.notes ?? []).map((n) => [pitchClass(n.note), n])),
  );
  const targets = $derived(new Set((chord?.targets ?? []).map((n) => pitchClass(n.note))));
  const rootPc = $derived(view?.keyPc ?? -1);

  const W = 34;
  const H = 22;
  const left = 30;
  const top = 14;
  const width = left + (FRETS + 1) * W;
  /** room under string 6 for the side dots, clear of the notes */
  const sideDots = top + 5 * H + 19;
  const height = sideDots + 8;
  const x = (fret: number) => left + fret * W - W / 2;
  const y = (string: number) => top + (string - 1) * H;
  // Side dots, as on the edge of a real neck: one dot, and two at the 12th fret.
  const markers = [3, 5, 7, 9, 12, 15];
</script>

<svg
  viewBox="0 0 {width} {height}"
  role="img"
  aria-label={view ? `${view.title} on the fretboard` : 'Fretboard'}
>
  <rect
    x={x(range.from) - W / 2}
    y={top - H / 2}
    width={(range.to - range.from + 1) * W}
    height={5 * H + H}
    class="window"
    rx="6"
  />
  {#each markers as m (m)}
    {#if m === 12}
      <circle cx={x(m) - 5} cy={sideDots} r="3" class="marker" />
      <circle cx={x(m) + 5} cy={sideDots} r="3" class="marker" />
    {:else}
      <circle cx={x(m)} cy={sideDots} r="3" class="marker" />
    {/if}
  {/each}
  {#each { length: FRETS + 1 } as _, fret (fret)}
    <line
      x1={left + fret * W}
      x2={left + fret * W}
      y1={top}
      y2={top + 5 * H}
      class:nut={fret === 0}
      class="fret"
    />
  {/each}
  {#each STRINGS as s (s)}
    <line
      x1={left}
      x2={width}
      y1={y(s)}
      y2={y(s)}
      class="string"
      class:active={strings.includes(s)}
    />
    <text x="6" y={y(s) + 4} class="label" class:active={strings.includes(s)}>{s}</text>
    {#each { length: FRETS + 1 } as _, fret (fret)}
      {@const pc = (OPEN_PC[s]! + fret) % 12}
      {@const note = names.get(pc)}
      {#if note}
        {@const on = strings.includes(s) && fret >= range.from && fret <= range.to}
        <g class="note" class:on class:root={pc === rootPc} class:target={targets.has(pc)}>
          <circle cx={x(fret)} cy={y(s)} r="9.5" />
          {#if on}<text x={x(fret)} y={y(s) + 3.5}>{note.name}</text>{/if}
        </g>
      {/if}
    {/each}
  {/each}
</svg>

<style>
  svg {
    width: 100%;
    height: auto;
    font-family: var(--font);
  }
  .window {
    fill: color-mix(in srgb, var(--accent) 8%, transparent);
  }
  .fret {
    stroke: var(--border);
    stroke-width: 1.5;
  }
  .fret.nut {
    stroke: var(--muted);
    stroke-width: 4;
  }
  .string {
    stroke: var(--border);
  }
  .string.active {
    stroke: var(--muted);
    stroke-width: 1.6;
  }
  .marker {
    fill: var(--muted);
  }
  .label {
    font-size: 9px;
    fill: var(--muted);
    text-anchor: middle;
  }
  .label.active {
    fill: var(--text);
    font-weight: 600;
  }
  .note circle {
    fill: transparent;
    stroke: var(--border);
  }
  .note.on circle {
    fill: var(--surface);
    stroke: var(--muted);
    stroke-width: 1.5;
  }
  .note.on.root circle {
    fill: var(--accent);
    stroke: var(--accent);
  }
  .note.on.target circle {
    stroke: var(--focus);
    stroke-width: 3;
  }
  .note text {
    font-size: 9px;
    text-anchor: middle;
    fill: var(--text);
  }
  .note.root text {
    fill: var(--accent-text);
    font-weight: 600;
  }
</style>
