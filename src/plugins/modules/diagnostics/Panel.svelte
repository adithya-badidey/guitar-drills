<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream } from '../../../core/events';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let leads = $state<number[]>([]);
  let skipped = $state(0);
  let count = $state(0);
  let latency = $state(0);

  $effect(() => {
    let last: { bar: number; beat: number } | null = null;
    return source.ahead(['beat'], (e) => {
      const lead = e.at - (source.now() + source.latency());
      leads = [...leads.slice(-199), lead];
      count += 1;
      latency = source.latency();
      if (last && last.bar === e.data.bar && e.data.number > last.beat + 1)
        skipped += e.data.number - last.beat - 1;
      last = { bar: e.data.bar, beat: e.data.number };
    });
  });

  const ms = (s: number) => `${Math.round(s * 1000)} ms`;
  const min = $derived(leads.length ? Math.min(...leads) : 0);
  const avg = $derived(leads.length ? leads.reduce((a, b) => a + b, 0) / leads.length : 0);
</script>

<dl>
  <div>
    <dt>Beats sent</dt>
    <dd>{count}</dd>
  </div>
  <div>
    <dt>Shortest lead</dt>
    <dd class:bad={leads.length > 0 && min < 0.05}>{ms(min)}</dd>
  </div>
  <div>
    <dt>Average lead</dt>
    <dd>{ms(avg)}</dd>
  </div>
  <div>
    <dt>Skipped beats</dt>
    <dd class:bad={skipped > 0}>{skipped}</dd>
  </div>
  <div>
    <dt>Output latency</dt>
    <dd>{ms(latency)}</dd>
  </div>
</dl>

<style>
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: 0.5rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
    font-size: 0.8rem;
  }
  dd {
    margin: 0;
    font-family: var(--mono);
  }
  .bad {
    color: var(--accent);
  }
</style>
