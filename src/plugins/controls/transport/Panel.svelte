<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller } from '../../../core/controller';
  import { shortcuts } from './index';

  let { source }: PanelProps<Controller, Record<string, never>> = $props();
  const ctl = $derived(source.state);

  $effect(() => shortcuts(source));
</script>

<div class="transport">
  {#if $ctl.transport === 'running'}
    <button class="primary" onclick={() => source.transport('pause')} aria-keyshortcuts="Space">
      Pause
    </button>
  {:else if $ctl.transport === 'time up'}
    <button class="primary" onclick={() => source.transport('reset')} aria-keyshortcuts="Space">
      Again
    </button>
  {:else}
    <button class="primary" onclick={() => source.transport('start')} aria-keyshortcuts="Space">
      {$ctl.transport === 'paused' ? 'Resume' : 'Start'}
    </button>
  {/if}
  <button onclick={() => source.transport('reset')}>Reset</button>
  <button onclick={() => source.transport('deal')} aria-keyshortcuts="R">Next drill</button>
  {#if $ctl.waiting}
    <span class="waiting" aria-live="polite">Next: {$ctl.waiting.view.title}</span>
  {/if}
  {#if $ctl.progress.complete}
    <span class="done" role="status">
      Lesson complete: all {$ctl.progress.steps} drills. Start goes through it again.
    </span>
  {/if}
  {#if $ctl.notice}<span class="notice" role="status">{$ctl.notice}</span>{/if}
</div>

<style>
  .transport {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
  }
  .primary {
    min-width: 6rem;
  }
  .done {
    font-weight: 600;
  }
  .waiting {
    color: var(--muted);
  }
  .notice {
    color: var(--accent);
  }
</style>
