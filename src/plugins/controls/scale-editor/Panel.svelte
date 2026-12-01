<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller } from '../../../core/controller';
  import { CHROMATIC_DEGREES, degree, degreeName, mod, pitchClass } from '../../../core/theory';

  let { source }: PanelProps<Controller, Record<string, never>> = $props();
  const ctl = $derived(source.state);
  const view = $derived($ctl.waiting?.view ?? $ctl.view);
  /** degree text in the scale, by semitones above the root */
  const present = $derived(
    new Map(view.notes.map((n) => [mod(pitchClass(n.note) - view.keyPc, 12), n.degree])),
  );

  function toggle(semitone: number) {
    if (semitone === 0) return;
    const kept = [...present.entries()].filter(([s]) => s !== semitone);
    if (!present.has(semitone))
      kept.push([semitone, degreeName(degree(CHROMATIC_DEGREES[semitone]!))]);
    const degrees = kept
      .sort((a, b) => a[0] - b[0])
      .map(([, d]) => d.replace(/♭/g, 'b').replace(/♯/g, '#'));
    source.set('harmony.key', view.keyPc);
    source.set('harmony.what', { kind: 'custom', degrees });
  }
</script>

{#if view.notes.length}
  <div class="keys" role="group" aria-label="Scale notes">
    {#each CHROMATIC_DEGREES as d, s (s)}
      <button
        aria-pressed={present.has(s)}
        disabled={s === 0}
        onclick={() => toggle(s)}
        title={s === 0 ? 'The root stays' : ''}
      >
        {present.get(s) ?? degreeName(degree(d))}
      </button>
    {/each}
  </div>
  <p class="hint">Changes start at the next bar line.</p>
{:else}
  <p class="hint">This drill has no scale to edit.</p>
{/if}

<style>
  .keys {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 0.3rem;
  }
  button {
    padding: 0.35rem 0;
    font-family: var(--mono);
  }
  button[aria-pressed='true'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-text);
  }
  .hint {
    margin: 0.5rem 0 0;
    color: var(--muted);
    font-size: 0.85rem;
  }
</style>
