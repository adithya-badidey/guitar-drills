<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream } from '../../../core/events';
  import { KNOWN_GENRES } from './patterns';
  import type { DrumSettings } from './index';

  let { source, settings, setSettings }: PanelProps<EventStream, DrumSettings> = $props();
  let genre = $state('none');
  $effect(() => source.onTime(['bar'], (e) => (genre = e.data.genre)));
  const unknown = $derived(!KNOWN_GENRES.has(genre));
</script>

<p class="genre">
  {genre === 'none' ? 'No drums for this drill' : `Playing ${genre}`}
  {#if unknown}
    <span
      class="warning"
      role="img"
      aria-label="Unknown genre"
      title="The drums don't know “{genre}”, so they keep quiet (FR-36)"
    >
      ⚠
    </span>
  {/if}
</p>
<div class="row">
  <label>
    Looseness
    <input
      type="range"
      min="0"
      max="30"
      value={settings.looseness}
      oninput={(e) => setSettings({ looseness: Number(e.currentTarget.value) })}
    />
  </label>
  <label>
    <input
      type="checkbox"
      checked={settings.fills}
      onchange={(e) => setSettings({ fills: e.currentTarget.checked })}
    /> Fills
  </label>
</div>

<style>
  .genre {
    margin: 0 0 0.5rem;
  }
  .warning {
    color: var(--accent);
    cursor: help;
  }
  .row {
    display: flex;
    gap: 1rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .row label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .row input {
    margin: 0;
  }
</style>
