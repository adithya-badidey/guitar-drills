<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { AudioChannel } from '../core/plugin';

  let {
    title,
    channel,
    wide = false,
    arranging = false,
    dragOver = false,
    onMove,
    onHide,
    onDragStart,
    onDragEnd,
    onDrop,
    children,
  }: {
    title: string;
    channel?: AudioChannel;
    wide?: boolean;
    arranging?: boolean;
    dragOver?: boolean;
    onMove?: (by: -1 | 1) => void;
    onHide?: () => void;
    onDragStart?: () => void;
    onDragEnd?: () => void;
    onDrop?: () => void;
    children: Snippet;
  } = $props();

  // A channel never changes for the life of a panel, so its starting values are read once.
  const initial = (() => ({ volume: channel?.volume ?? 0.8, muted: channel?.muted ?? false }))();
  let volume = $state(initial.volume);
  let muted = $state(initial.muted);
  let attempt = $state(0);
  let over = $state(false);

  $effect(() => {
    if (!channel) return;
    channel.volume = volume;
    channel.muted = muted;
  });
</script>

<section
  class="panel"
  class:wide
  class:arranging
  class:target={over && dragOver}
  aria-label={title}
  draggable={arranging}
  ondragstart={(e) => {
    e.dataTransfer?.setData('text/plain', title);
    onDragStart?.();
  }}
  ondragend={() => onDragEnd?.()}
  ondragover={(e) => {
    if (!dragOver) return;
    e.preventDefault();
    over = true;
  }}
  ondragleave={() => (over = false)}
  ondrop={(e) => {
    e.preventDefault();
    over = false;
    onDrop?.();
  }}
>
  <header>
    <h2>{title}</h2>
    {#if arranging}
      <div class="strip" role="group" aria-label="Arrange {title}">
        <button class="icon" onclick={() => onMove?.(-1)} aria-label="Move {title} earlier">
          ↑
        </button>
        <button class="icon" onclick={() => onMove?.(1)} aria-label="Move {title} later">↓</button>
        <button class="icon" onclick={() => onHide?.()} aria-label="Hide {title}">Hide</button>
      </div>
    {:else if channel}
      <div class="strip">
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          bind:value={volume}
          aria-label="{title} volume"
        />
        <button
          class="icon"
          aria-pressed={muted}
          onclick={() => (muted = !muted)}
          aria-label="Mute {title}"
        >
          {muted ? 'Muted' : 'Mute'}
        </button>
      </div>
    {/if}
  </header>
  {#key attempt}
    <svelte:boundary>
      {@render children()}
      {#snippet failed(error)}
        <p class="error" role="alert">
          This panel stopped working: {(error as Error)?.message ?? error}
        </p>
        <button onclick={() => attempt++}>Reload panel</button>
      {/snippet}
    </svelte:boundary>
  {/key}
</section>

<style>
  .panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    padding: 0.75rem 1rem 1rem;
    min-width: 0;
  }
  .wide {
    grid-column: 1 / -1;
  }
  .arranging {
    border-style: dashed;
    cursor: grab;
  }
  .target {
    border-color: var(--accent);
    box-shadow: inset 0 3px 0 var(--accent);
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }
  h2 {
    margin: 0;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
  }
  .strip {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .strip input {
    width: 6rem;
  }
  .icon {
    font-size: 0.75rem;
    padding: 0.15rem 0.5rem;
  }
  .error {
    color: var(--accent);
  }
</style>
