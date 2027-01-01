<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { DrillView, EventStream } from '../../../core/events';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let view = $state<DrillView | null>(null);
  let current = $state(-1);
  let pass = $state(0);

  $effect(() => {
    const offs = [
      source.onTime(['drill'], (e) => {
        view = e.data.view;
        current = -1;
      }),
      source.onTime(['chord'], (e) => (current = e.data.index)),
      source.onTime(['pass'], (e) => (pass = e.data.number)),
      source.onTime(['cancel'], () => (current = -1)),
    ];
    return () => offs.forEach((off) => off());
  });
  /** Some progressions go outside and come home: say which is which. */
  const goesOut = $derived(view?.chords.some((c) => c.chord.outside) ?? false);
</script>

{#if view && view.chords.length}
  <p class="name">{view.progression} in {view.key}{pass > 0 ? ` · pass ${pass}` : ''}</p>
  <ol class="chords">
    {#each view.chords as c, i (i)}
      <li
        class:on={i === current}
        class:outside={c.chord.outside}
        aria-current={i === current ? 'true' : undefined}
      >
        <span class="symbol">{c.chord.symbol}</span>
        <span class="numeral">{c.chord.numeral}</span>
        {#if c.chord.scaleName}<span class="scale">{c.chord.scaleName}</span>{/if}
        {#if goesOut}<span class="place">{c.chord.outside ? 'Outside' : 'Home'}</span>{/if}
      </li>
    {/each}
  </ol>
{:else}
  <p class="name">No chords: set Backing to chords to play a progression.</p>
{/if}

<style>
  .name {
    margin: 0 0 0.5rem;
    color: var(--muted);
  }
  .chords {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 3.6rem;
    padding: 0.35rem 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.4rem;
  }
  li.on {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-text);
  }
  li.outside {
    border-style: dashed;
    border-color: var(--accent);
  }
  .scale,
  .place {
    font-size: 0.8rem;
  }
  .place {
    font-weight: 600;
  }
  .symbol {
    font-weight: 600;
  }
  .numeral {
    font-size: 0.8rem;
    opacity: 0.8;
  }
</style>
