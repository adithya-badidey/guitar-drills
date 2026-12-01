<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { EventStream } from '../../../core/events';
  import type { CueSettings } from './index';

  let { settings, setSettings }: PanelProps<EventStream, CueSettings> = $props();
</script>

<p class="muted">A chime when a new drill starts.</p>
<label>
  <input
    type="checkbox"
    checked={settings.countdown}
    onchange={(e) => setSettings({ countdown: e.currentTarget.checked })}
  /> Beep in the last 3 seconds of a drill
</label>

<style>
  .muted {
    margin: 0 0 0.4rem;
    color: var(--muted);
    font-size: 0.85rem;
  }
  label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
</style>
