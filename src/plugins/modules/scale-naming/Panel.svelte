<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { DrillView, EventStream } from '../../../core/events';
  import { degree, nameScale, note, noteName, parentOf, scaleType } from '../../../core/theory';

  let { source }: PanelProps<EventStream, Record<string, never>> = $props();
  let view = $state<DrillView | null>(null);
  $effect(() => source.onTime(['drill'], (e) => (view = e.data.view)));

  const name = $derived(
    view && view.notes.length
      ? nameScale(view.notes.map((n) => degree(n.degree.replace('♭', 'b').replace('♯', '#'))))
      : null,
  );
  const parent = $derived.by(() => {
    if (!view || !name?.exact) return null;
    const p = parentOf(
      note(view.key.replace('♭', 'b').replace('♯', '#')),
      scaleType(name.exact.id),
    );
    return p ? `Mode ${p.mode} of ${noteName(p.parentKey)} ${p.parent}` : null;
  });
</script>

{#if view && name}
  <p class="name">{view.key} {name.name}</p>
  {#if parent}<p class="parent">{parent}</p>{/if}
  <p class="formula" aria-label="Formula">{view.notes.map((n) => n.degree).join(' ')}</p>
{:else}
  <p class="parent">No scale in this drill.</p>
{/if}

<style>
  .name {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 600;
  }
  .parent {
    margin: 0.2rem 0 0;
    color: var(--muted);
  }
  .formula {
    margin: 0.4rem 0 0;
    font-family: var(--mono);
  }
</style>
