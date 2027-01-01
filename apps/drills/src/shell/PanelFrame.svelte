<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    title,
    mix,
    onMix,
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
    /** the panel's volume and mute, for modules with sound */
    mix?: { readonly volume: number; readonly muted: boolean };
    onMix?: (change: { volume?: number; muted?: boolean }) => void;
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

  let attempt = $state(0);
  let over = $state(false);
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
    {:else if mix}
      <div class="strip">
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={mix.volume}
          oninput={(e) => onMix?.({ volume: Number(e.currentTarget.value) })}
          aria-label="{title} volume"
        />
        <button
          class="icon"
          aria-pressed={mix.muted}
          onclick={() => onMix?.({ muted: !mix.muted })}
          aria-label="Mute {title}"
        >
          {mix.muted ? 'Muted' : 'Mute'}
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
