<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createController } from '../core/controller';
  import { createAudioEngine, startTicker } from '../platform';
  import { localRecordStore } from '../platform/storage';
  import {
    controls,
    curricula,
    hiddenByDefault,
    instruments,
    modules,
    widePanels,
  } from './registry';
  import { migrate, pluginSettings, RECORD_VERSION, type SavedState } from './persist';
  import PanelFrame from './PanelFrame.svelte';

  const version = __APP_VERSION__;
  const store = localRecordStore<SavedState>('guitar-drills');
  const loaded = store.load();
  const saved = migrate(loaded.record);
  let storageNotice = $state<string | null>(loaded.error);

  const engine = createAudioEngine();
  const controller = createController({
    clock: engine,
    rng: Math.random,
    curricula,
    instruments,
    saved: saved.controller ?? undefined,
    latency: () => engine.latency,
    onError: (error, event) => console.error(`A module failed on a ${event.type} event`, error),
  });

  const plugins = [...controls, ...modules];
  // Each plug-in's settings, migrated by the plug-in itself (Section 7.3).
  const settings = $state<Record<string, Record<string, unknown>>>(
    Object.fromEntries(
      plugins.map((p) => [
        p.id,
        pluginSettings(p.settings, saved.plugins[p.id]) as Record<string, unknown>,
      ]),
    ),
  );
  const placements = saved.layout.panels.expanded ?? [];
  const shown = $state<Record<string, boolean>>(
    Object.fromEntries(
      plugins.map((p) => [
        p.id,
        placements.find((x) => x.id === p.id)?.shown ?? !hiddenByDefault.has(p.id),
      ]),
    ),
  );
  const setter = (id: string) => (change: object) => Object.assign(settings[id]!, change);

  // Saved about half a second after the last change, and when the page is hidden (Section 7.3).
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  function save() {
    clearTimeout(saveTimer);
    const record: SavedState = {
      version: RECORD_VERSION,
      savedBy: version,
      controller: controller.saved(),
      plugins: Object.fromEntries(
        plugins.map((p) => [
          p.id,
          { version: p.settings?.version ?? 1, settings: $state.snapshot(settings[p.id]) },
        ]),
      ),
      layout: {
        presentation: 'expanded',
        panels: { expanded: plugins.map((p) => ({ id: p.id, shown: shown[p.id] ?? true })) },
      },
      display: saved.display,
    };
    storageNotice = store.save(record) ?? storageNotice;
  }
  const saveSoon = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 500);
  };
  const unsubscribe = controller.state.subscribe(saveSoon);
  $effect(() => {
    JSON.stringify(settings);
    JSON.stringify(shown);
    saveSoon();
  });
  const onHide = () => document.visibilityState === 'hidden' && save();
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', save);

  // Sound parts keep playing when their panel is hidden (Q-50).
  const sounds = modules
    .filter((m) => m.sound)
    .map((m) => ({
      id: m.id,
      channel: engine.channel(m.id),
      part: m.sound!({
        engine,
        channel: engine.channel(m.id),
        events: controller.events,
        settings: () => settings[m.id] as never,
      }),
    }));
  const channelOf = (id: string) => sounds.find((s) => s.id === id)?.channel;

  // Sound may only start from a key press or a tap (Section 6.1).
  let audioBlocked = $state(false);
  const unlock = () => {
    if (engine.running) return;
    engine.resume().then(
      () => (audioBlocked = false),
      () => (audioBlocked = true),
    );
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);

  const ticker = startTicker(() => controller.tick());
  let frame = requestAnimationFrame(function loop() {
    controller.events.flush();
    frame = requestAnimationFrame(loop);
  });

  onDestroy(() => {
    save();
    unsubscribe();
    ticker.stop();
    cancelAnimationFrame(frame);
    sounds.forEach((s) => s.part.dispose());
    controller.dispose();
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
    window.removeEventListener('pagehide', save);
    document.removeEventListener('visibilitychange', onHide);
  });
</script>

<div class="app">
  <header class="top">
    <h1>Guitar Drills</h1>
    <span class="version">v{version}</span>
  </header>
  {#if audioBlocked}
    <p class="notice" role="alert">
      Your browser didn't allow sound to start. Tap Start again to try once more.
    </p>
  {/if}
  {#if storageNotice}
    <p class="notice" role="status">
      {storageNotice} <button onclick={() => (storageNotice = null)}>OK</button>
    </p>
  {/if}

  <main class="layout">
    <div class="controls">
      {#each controls as c (c.id)}
        {#if shown[c.id]}
          {@const Panel = c.panel}
          <PanelFrame title={c.title}>
            <Panel
              source={controller}
              settings={settings[c.id] as never}
              setSettings={setter(c.id)}
            />
          </PanelFrame>
        {/if}
      {/each}
    </div>
    <div class="modules">
      {#each modules as m (m.id)}
        {#if m.panel && shown[m.id]}
          {@const Panel = m.panel}
          <PanelFrame title={m.title} channel={channelOf(m.id)} wide={widePanels.has(m.id)}>
            <Panel
              source={controller.events}
              settings={settings[m.id] as never}
              setSettings={setter(m.id)}
            />
          </PanelFrame>
        {:else if !m.panel && m.sound && shown[m.id]}
          <PanelFrame title={m.title} channel={channelOf(m.id)}>
            <p class="muted">Sound only.</p>
          </PanelFrame>
        {/if}
      {/each}
      <details class="more">
        <summary>Panels</summary>
        {#each plugins as p (p.id)}
          <label><input type="checkbox" bind:checked={shown[p.id]} /> {p.title}</label>
        {/each}
      </details>
    </div>
  </main>
</div>

<style>
  .app {
    max-width: 80rem;
    margin: 0 auto;
    padding: 1rem;
  }
  .top {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
    margin-bottom: 1rem;
  }
  h1 {
    margin: 0;
    font-size: 1.3rem;
  }
  .version,
  .muted {
    color: var(--muted);
    font-size: 0.8rem;
    margin: 0;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(18rem, 24rem) 1fr;
    gap: 1rem;
    align-items: start;
  }
  .controls,
  .modules {
    display: grid;
    gap: 1rem;
    min-width: 0;
  }
  .modules {
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
  }
  .more {
    grid-column: 1 / -1;
    color: var(--muted);
  }
  .more label {
    margin-right: 1rem;
    white-space: nowrap;
  }
  .notice {
    color: var(--accent);
  }
  @media (max-width: 48rem) {
    .layout {
      grid-template-columns: 1fr;
    }
  }
</style>
