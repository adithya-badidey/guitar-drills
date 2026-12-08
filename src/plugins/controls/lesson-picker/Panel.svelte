<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller } from '../../../core/controller';

  let { source }: PanelProps<Controller, Record<string, never>> = $props();
  const ctl = $derived(source.state);
</script>

<label class="picker">
  <span class="label">Lesson</span>
  <select value={$ctl.lesson.id} onchange={(e) => source.lesson(e.currentTarget.value)}>
    {#each $ctl.curricula as c (c.id)}
      <optgroup label={c.title}>
        {#each c.lessons as l (l.id)}<option value={l.id}>{l.title}</option>{/each}
      </optgroup>
    {/each}
  </select>
</label>
<p class="summary">{$ctl.lesson.summary}</p>

<style>
  .picker {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .label {
    color: var(--muted);
    font-size: 0.8rem;
  }
  .summary {
    margin: 0.5rem 0 0;
    color: var(--muted);
  }
</style>
