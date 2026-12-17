<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream } from '../../../core/events';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let groups = $state<number[]>([2, 2]);
  let current = $state(0);
  let bar = $state(0);
  let resting = $state(false);

  $effect(() => {
    const offs = [
      source.onTime(['bar'], (e) => {
        groups = [...e.data.meter.groups];
        bar = e.data.number;
        resting = e.data.resting;
      }),
      source.onTime(['beat'], (e) => (current = e.data.number)),
      // A count-in can follow a silent bar.
      source.onTime(['count'], () => (resting = false)),
      source.onTime(['cancel'], () => {
        current = 0;
        resting = false;
      }),
    ];
    return () => offs.forEach((off) => off());
  });

  const starts = $derived(groups.map((_, i) => groups.slice(0, i).reduce((a, b) => a + b, 0)));
</script>

<div
  class="lights"
  role="img"
  aria-label={resting
    ? 'The band has stopped: keep time'
    : current
      ? `Beat ${current}, bar ${bar}`
      : 'Stopped'}
>
  {#each groups as size, g (g)}
    <div class="group">
      {#each { length: size } as _, i (i)}
        {@const n = starts[g]! + i + 1}
        <span
          class="light"
          class:on={n === current && !resting}
          class:down={n === 1}
          class:start={i === 0}
        ></span>
      {/each}
    </div>
  {/each}
</div>
<!-- Dark in the gap: the lights would keep time for you. -->
{#if resting}<p class="resting" aria-hidden="true">Band out: keep time</p>{/if}

<style>
  .resting {
    margin: 0;
    text-align: center;
    color: var(--muted);
  }
  .lights {
    display: flex;
    gap: 0.9rem;
    justify-content: center;
    padding: 0.5rem 0;
  }
  .group {
    display: flex;
    gap: 0.4rem;
  }
  .light {
    width: 1.4rem;
    height: 1.4rem;
    border-radius: 50%;
    border: 2px solid var(--border);
    transition: background 60ms;
  }
  .light.start {
    border-color: var(--muted);
  }
  .light.on {
    background: var(--muted);
  }
  .light.on.down {
    background: var(--accent);
    border-color: var(--accent);
  }
  @media (prefers-reduced-motion: reduce) {
    .light.on {
      background: var(--border);
    }
  }
</style>
