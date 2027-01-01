<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream, EventOf } from '../../../core/events';
  import { clockText } from './index';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();

  let drill = $state<EventOf<'drill'> | null>(null);
  /** time left frozen by a cancel (a pause) */
  let frozen = $state<number | null>(null);
  let next = $state<string | null>(null);
  let sessionAt = $state<number | null>(null);
  let now = $state(0);

  $effect(() => {
    const offs = [
      source.onTime(['drill'], (e) => {
        drill = e;
        frozen = null;
        next = null;
      }),
      source.onTime(['next'], (e) => (next = e.data.view.title)),
      source.onTime(['session'], (e) => (sessionAt = e.at)),
      source.onTime(['cancel'], (e) => {
        if (!drill || !(e.types === 'all' || e.types.includes('drill'))) return;
        frozen = left(e.at);
        if (e.types === 'all' || e.types.includes('next')) next = null;
      }),
    ];
    let frame = requestAnimationFrame(function loop() {
      now = source.now();
      frame = requestAnimationFrame(loop);
    });
    return () => {
      offs.forEach((off) => off());
      cancelAnimationFrame(frame);
    };
  });

  function left(at: number): number {
    if (!drill) return 0;
    if (drill.duration === null)
      return drill.data.elapsed + (drill.data.running ? at - drill.at : 0);
    return drill.duration - (drill.data.running ? Math.max(0, at - drill.at) : 0);
  }

  const shown = $derived(frozen ?? left(now));
  const counting = $derived(drill?.duration === null);
  const progress = $derived(
    drill?.duration ? 1 - Math.max(0, shown) / (drill.duration + (drill.data.elapsed ?? 0)) : 0,
  );
</script>

<div class="timer">
  <div class="time" aria-live="off" class:up={!counting && shown <= 0}>{clockText(shown)}</div>
  {#if !counting}
    <div
      class="bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <div style:width="{Math.min(100, progress * 100)}%"></div>
    </div>
  {/if}
  <dl>
    <div>
      <dt>Drills</dt>
      <dd>{drill ? drill.data.number - 1 : 0}</dd>
    </div>
    <div>
      <dt>Session</dt>
      <dd>{sessionAt === null ? '0:00' : clockText(now - sessionAt)}</dd>
    </div>
  </dl>
  {#if next}<p class="next" aria-live="polite">Up next: <strong>{next}</strong></p>{/if}
</div>

<style>
  .time {
    font-size: 3.2rem;
    font-weight: 600;
    text-align: center;
    font-family: var(--mono);
    letter-spacing: -0.02em;
  }
  .time.up {
    color: var(--accent);
  }
  .bar {
    height: 0.4rem;
    border-radius: 0.2rem;
    background: var(--border);
    overflow: hidden;
  }
  .bar div {
    height: 100%;
    background: var(--accent);
  }
  dl {
    display: flex;
    justify-content: space-around;
    margin: 0.6rem 0 0;
  }
  dl div {
    text-align: center;
  }
  dt {
    color: var(--muted);
    font-size: 0.8rem;
  }
  dd {
    margin: 0;
    font-family: var(--mono);
  }
  .next {
    margin: 0.6rem 0 0;
    text-align: center;
  }
</style>
