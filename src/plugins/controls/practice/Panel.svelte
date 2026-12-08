<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller, MusicalTime } from '../../../core/controller';
  import { DRILL_LENGTHS } from './index';

  let { source }: PanelProps<Controller, Record<string, never>> = $props();
  const ctl = $derived(source.state);
</script>

<div class="grid">
  <label>
    <span>Drill length</span>
    <select
      value={String($ctl.practice.drillLength)}
      onchange={(e) =>
        source.practice({
          drillLength: e.currentTarget.value === 'null' ? null : Number(e.currentTarget.value),
        })}
    >
      {#each DRILL_LENGTHS as d (d.label)}<option value={String(d.value)}>{d.label}</option>{/each}
    </select>
  </label>
  <label>
    <span>For progressions</span>
    <select
      value={String($ctl.practice.choruses)}
      onchange={(e) =>
        source.practice({
          choruses: e.currentTarget.value === 'null' ? null : Number(e.currentTarget.value),
        })}
    >
      <option value="null">Use the drill length</option>
      {#each [1, 2, 3, 4, 8] as n (n)}<option value={String(n)}>
          {n}
          {n === 1 ? 'chorus' : 'choruses'}
        </option>{/each}
    </select>
  </label>
  <label>
    <span>When time is up</span>
    <select
      value={$ctl.practice.whenTimeUp}
      onchange={(e) => source.practice({ whenTimeUp: e.currentTarget.value as 'deal' | 'stop' })}
    >
      <option value="deal">Deal the next drill</option>
      <option value="stop">Stop</option>
    </select>
  </label>
  <label>
    <span>Count-in</span>
    <select
      value={String($ctl.practice.countIn)}
      onchange={(e) => source.practice({ countIn: Number(e.currentTarget.value) })}
    >
      <option value="0">None</option>
      <option value="1">1 bar</option>
      <option value="2">2 bars</option>
    </select>
  </label>
  <label class="check">
    <input
      type="checkbox"
      checked={$ctl.practice.countInBetween}
      disabled={!$ctl.practice.countIn}
      onchange={(e) => source.practice({ countInBetween: e.currentTarget.checked })}
    />
    <span>Count in between drills too</span>
  </label>
  <label>
    <span>Musical time</span>
    <select
      value={$ctl.practice.musicalTime}
      onchange={(e) => source.practice({ musicalTime: e.currentTarget.value as MusicalTime })}
      aria-keyshortcuts="B"
    >
      <option value="synced">With the timer</option>
      <option value="always">Always</option>
      <option value="off">Off</option>
    </select>
  </label>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: 0.6rem;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  label.check {
    flex-direction: row;
    align-items: center;
    align-self: end;
    gap: 0.4rem;
  }
  span {
    color: var(--muted);
    font-size: 0.8rem;
  }
</style>
