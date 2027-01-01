<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream } from '../../../core/events';
  import type { ClickSettings } from './index';

  let { settings, setSettings }: PanelProps<EventStream, ClickSettings> = $props();
  const subdivisions = [
    { value: 1, label: 'Beats' },
    { value: 2, label: '8ths' },
    { value: 3, label: 'Triplets' },
    { value: 4, label: '16ths' },
  ] as const;
</script>

<div class="row">
  <label>
    Clicks
    <select
      value={settings.subdivision}
      onchange={(e) =>
        setSettings({ subdivision: Number(e.currentTarget.value) as ClickSettings['subdivision'] })}
    >
      {#each subdivisions as s (s.value)}<option value={s.value}>{s.label}</option>{/each}
    </select>
  </label>
  <label>
    <input
      type="checkbox"
      checked={settings.twoAndFour}
      onchange={(e) => setSettings({ twoAndFour: e.currentTarget.checked })}
    /> On 2 and 4
  </label>
  <label>
    <input
      type="checkbox"
      checked={settings.accent}
      onchange={(e) => setSettings({ accent: e.currentTarget.checked })}
    /> Accent bar
  </label>
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
  }
  .row label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
</style>
