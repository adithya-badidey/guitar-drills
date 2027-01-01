<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller, PartState } from '../../../core/controller';
  import { isRange, type Order, type PartPath, type Pool } from '../../../core/model';
  import { same, type PartsSettings } from './index';

  let { source, settings }: PanelProps<Controller, PartsSettings> = $props();
  const ctl = $derived(source.state);
  const rows = $derived(
    Object.entries($ctl.parts).filter(([path]) =>
      settings.prefixes.some((p) => path === p || path.startsWith(p)),
    ),
  );
  let open = $state<string | null>(null);

  const ORDERS: readonly { value: Order; label: string }[] = [
    { value: 'random', label: 'Random' },
    { value: 'shuffle', label: 'Each once, shuffled' },
    { value: 'in order', label: 'In order' },
    { value: 'cycle of 4ths', label: 'Cycle of 4ths' },
  ];

  const indexOf = (list: readonly unknown[], value: unknown) =>
    list.findIndex((o) => same(o, value));
  const inList = (pool: Pool, value: unknown) =>
    !isRange(pool.options) && indexOf(pool.options, value) >= 0;

  function toggle(path: string, part: PartState, option: unknown) {
    if (isRange(part.pool.options)) return;
    const has = inList(part.pool, option);
    const options = has
      ? part.pool.options.filter((o) => !same(o, option))
      : [...part.pool.options, option];
    // Keep the universe's order, so the pool reads the same way every time.
    options.sort((a, b) => indexOf(part.options, a) - indexOf(part.options, b));
    source.pool(path as PartPath, { ...part.pool, options });
  }

  function range(path: string, part: PartState, min: number, max: number) {
    source.pool(path as PartPath, { ...part.pool, options: { min, max, step: 1 } });
  }
</script>

<div class="parts">
  {#each rows as [path, part] (path)}
    <div class="part">
      <div class="row">
        <span class="label" id="label-{path}">{part.label}</span>
        {#if part.implied}
          <span class="value implied" title="Follows from the scale">
            {part.describe(part.value)}
          </span>
        {:else if isRange(part.pool.options)}
          <input
            type="number"
            aria-labelledby="label-{path}"
            min={part.pool.options.min}
            max={part.pool.options.max}
            value={part.value as number}
            onchange={(e) => source.set(path as PartPath, Number(e.currentTarget.value))}
          />
        {:else}
          <select
            aria-labelledby="label-{path}"
            value={String(indexOf(part.pool.options, part.value))}
            onchange={(e) =>
              source.set(
                path as PartPath,
                (part.pool.options as unknown[])[Number(e.currentTarget.value)],
              )}
          >
            {#if indexOf(part.pool.options as unknown[], part.value) < 0}
              <option value="-1">{part.describe(part.value)}</option>
            {/if}
            {#each part.pool.options as o, i (i)}<option value={String(i)}>
                {part.describe(o)}
              </option>{/each}
          </select>
        {/if}
        <button
          class="pin"
          aria-pressed={part.pinned}
          aria-label="{part.pinned ? 'Unpin' : 'Pin'} {part.label}"
          disabled={part.implied}
          onclick={() => source.pin(path as PartPath, !part.pinned)}
        >
          {part.pinned ? 'Pinned' : 'Pin'}
        </button>
        <button
          class="more"
          aria-expanded={open === path}
          aria-label="{part.label} pool"
          onclick={() => (open = open === path ? null : path)}
        >
          Pool{part.custom ? ' •' : ''}
        </button>
      </div>
      {#if open === path}
        <div class="pool">
          {#if isRange(part.pool.options)}
            {@const r = part.pool.options}
            <label>
              From <input
                type="number"
                min={part.range?.min}
                max={r.max}
                value={r.min}
                onchange={(e) => range(path, part, Number(e.currentTarget.value), r.max)}
              />
            </label>
            <label>
              to <input
                type="number"
                min={r.min}
                max={part.range?.max}
                value={r.max}
                onchange={(e) => range(path, part, r.min, Number(e.currentTarget.value))}
              />
            </label>
          {:else}
            <div class="options">
              {#each part.options as o, i (i)}
                <label>
                  <input
                    type="checkbox"
                    checked={inList(part.pool, o)}
                    onchange={() => toggle(path, part, o)}
                  />
                  {part.describe(o)}
                </label>
              {/each}
            </div>
            <label>
              Order
              <select
                value={part.pool.order}
                onchange={(e) =>
                  source.pool(path as PartPath, {
                    ...part.pool,
                    order: e.currentTarget.value as Order,
                  })}
              >
                {#each ORDERS as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
              </select>
            </label>
          {/if}
          {#if part.custom}<button onclick={() => source.pool(path as PartPath, null)}>
              Use the lesson’s pool
            </button>{/if}
        </div>
      {/if}
    </div>
  {/each}
</div>

<style>
  .parts {
    display: grid;
    gap: 0.5rem;
  }
  .row {
    display: grid;
    grid-template-columns: 5rem 1fr auto auto;
    gap: 0.4rem;
    align-items: center;
  }
  .label {
    color: var(--muted);
    font-size: 0.85rem;
  }
  select,
  input[type='number'] {
    min-width: 0;
    width: 100%;
  }
  .implied {
    font-style: italic;
  }
  .pin,
  .more {
    font-size: 0.8rem;
    padding: 0.3rem 0.5rem;
  }
  .pool {
    margin: 0.4rem 0 0.2rem 5.4rem;
    display: grid;
    gap: 0.4rem;
  }
  .options {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.8rem;
    max-height: 12rem;
    overflow: auto;
    font-size: 0.85rem;
  }
</style>
