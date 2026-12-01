<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller } from '../../../core/controller';
  import { whatYouHear } from './hear';

  let { source }: PanelProps<Controller, Record<string, never>> = $props();
  const ctl = $derived(source.state);
  const hear = $derived(whatYouHear($ctl.waiting?.view ?? $ctl.view));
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

{#if $ctl.lesson.steps?.length}
  <h3>How to practise</h3>
  <ol>
    {#each $ctl.lesson.steps as step, i (i)}<li>{step}</li>{/each}
  </ol>
{/if}

{#if $ctl.lesson.focus?.length}
  <h3>Focus on</h3>
  <ul>
    {#each $ctl.lesson.focus as point, i (i)}<li>{point}</li>{/each}
  </ul>
{/if}

<h3>What you’ll hear</h3>
<ul class="hear">
  {#each hear as line, i (i)}<li>{line}</li>{/each}
</ul>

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
    margin: 0.6rem 0 0;
  }
  h3 {
    margin: 0.9rem 0 0.3rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--muted);
  }
  ol,
  ul {
    margin: 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.3rem;
  }
  .hear {
    color: var(--muted);
  }
</style>
