<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { DrillView, EventStream } from '../../../core/events';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let view = $state<DrillView | null>(null);
  let place = $state<{ step: number; steps: number | null }>({ step: 1, steps: null });

  $effect(() =>
    source.onTime(['drill'], (e) => {
      view = e.data.view;
      place = { step: e.data.step, steps: e.data.steps };
    }),
  );
</script>

{#if view}
  <div class="drill" aria-live="polite">
    {#if place.steps !== null}
      <p class="step">Drill {place.step} of {place.steps}</p>
    {/if}
    <h3>{view.title}</h3>
    {#if view.notes.length}
      <ol class="notes" aria-label="Notes">
        {#each view.notes as n (n.degree)}
          <li><span class="name">{n.name}</span><span class="degree">{n.degree}</span></li>
        {/each}
      </ol>
    {/if}
    {#if view.details.length}
      <dl>
        {#each view.details as d (d.label)}
          <div>
            <dt>{d.label}</dt>
            <dd>{d.value}</dd>
          </div>
        {/each}
      </dl>
    {/if}
  </div>
{:else}
  <p class="empty">Press Start, or Space.</p>
{/if}

<style>
  .step {
    margin: 0 0 0.2rem;
    color: var(--muted);
    font-size: 0.85rem;
    text-align: center;
  }
  h3 {
    margin: 0 0 0.6rem;
    font-size: 2rem;
    text-align: center;
  }
  .notes {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.4rem;
    padding: 0;
    margin: 0 0 0.8rem;
    list-style: none;
  }
  .notes li {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 2.6rem;
    padding: 0.3rem 0.4rem;
    border: 1px solid var(--border);
    border-radius: 0.4rem;
  }
  .name {
    font-weight: 600;
    font-size: 1.15rem;
  }
  .degree {
    color: var(--muted);
    font-size: 0.8rem;
  }
  dl {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.3rem 1.2rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
    font-size: 0.8rem;
  }
  dd {
    margin: 0;
  }
  .empty {
    text-align: center;
    color: var(--muted);
  }
</style>
