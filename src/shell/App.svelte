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
  import {
    migrate,
    pluginSettings,
    RECORD_VERSION,
    type PanelPlacement,
    type Presentation,
    type SavedState,
  } from './persist';
  import { arrange, dropBefore, move, PRESENTATIONS, setShown, type Layout } from './layout';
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
  // Layouts: three arrangements of the same panels, each remembered (FR-35, Q-60).
  const ids = plugins.map((p) => p.id);
  const isControl = new Set(controls.map((c) => c.id));
  const sameArea = (a: string, b: string) => isControl.has(a) === isControl.has(b);
  let presentation = $state<Presentation>(saved.layout.presentation);
  const layouts = $state<Layout>({
    compact: arrange('compact', saved.layout.panels.compact, ids, hiddenByDefault),
    expanded: arrange('expanded', saved.layout.panels.expanded, ids, hiddenByDefault),
    stage: arrange('stage', saved.layout.panels.stage, ids, hiddenByDefault),
  });
  let arranging = $state(false);
  let dragging = $state<string | null>(null);
  const current = $derived(layouts[presentation]);
  const shownIn = (area: 'controls' | 'modules') =>
    current.filter((p) => p.shown && (area === 'controls') === isControl.has(p.id));
  const byId = new Map(plugins.map((p) => [p.id, p]));
  const update = (list: PanelPlacement[]) => (layouts[presentation] = list);

  // Display: user scale and theme (QR-5, Section 8.4).
  let display = $state({ ...saved.display });
  $effect(() => {
    document.documentElement.style.setProperty('--scale', String(display.scale));
    if (display.theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = display.theme;
  });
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
      layout: { presentation, panels: $state.snapshot(layouts) },
      display: $state.snapshot(display),
      mixer: $state.snapshot(mixer),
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
    JSON.stringify(layouts);
    JSON.stringify(display);
    JSON.stringify(mixer);
    void presentation;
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
  // Each sound module's volume and mute, remembered between visits.
  const mixer = $state<Record<string, { volume: number; muted: boolean }>>(
    Object.fromEntries(
      sounds.map((s) => [s.id, { volume: 0.8, muted: false, ...saved.mixer[s.id] }]),
    ),
  );
  $effect(() => {
    for (const s of sounds) {
      s.channel.volume = mixer[s.id]!.volume;
      s.channel.muted = mixer[s.id]!.muted;
    }
  });

  // Sound may only start from a key press or a tap (Section 6.1). Browsers
  // differ on which events count (Firefox may want a whole click), so every
  // one of them tries. A refusal can leave resume() waiting rather than failing,
  // and the app's clock is the audio clock, so if sound still isn't running
  // shortly after a press, say so instead of sitting frozen.
  let audioBlocked = $state(false);
  let check: ReturnType<typeof setTimeout> | undefined;
  const unlock = () => {
    if (engine.running) return;
    engine.resume().then(
      () => (audioBlocked = !engine.running),
      () => (audioBlocked = true),
    );
    clearTimeout(check);
    check = setTimeout(() => (audioBlocked = !engine.running), 500);
  };
  const onState = () => (audioBlocked = audioBlocked && !engine.running);
  engine.context.addEventListener('statechange', onState);
  const gestures = ['pointerdown', 'pointerup', 'click', 'keydown', 'keyup', 'touchend'] as const;
  for (const g of gestures) window.addEventListener(g, unlock, true);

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
    for (const g of gestures) window.removeEventListener(g, unlock, true);
    engine.context.removeEventListener('statechange', onState);
    clearTimeout(check);
    window.removeEventListener('pagehide', save);
    document.removeEventListener('visibilitychange', onHide);
  });
</script>

<div class="app" class:stage={presentation === 'stage'}>
  <header class="top">
    <h1>Guitar Drills</h1>
    <span class="version">v{version}</span>
    <div class="views" role="group" aria-label="Layout">
      {#each PRESENTATIONS as p (p.id)}
        <button aria-pressed={presentation === p.id} onclick={() => (presentation = p.id)}>
          {p.label}
        </button>
      {/each}
    </div>
    <button class="arrange" aria-pressed={arranging} onclick={() => (arranging = !arranging)}>
      {arranging ? 'Done arranging' : 'Arrange'}
    </button>
    <details class="display">
      <summary>Display</summary>
      <div class="menu">
        <label>
          Size {Math.round(display.scale * 100)}%
          <input type="range" min="0.75" max="2" step="0.05" bind:value={display.scale} />
        </label>
        <label>
          Theme
          <select bind:value={display.theme}>
            <option value="system">Match the system</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
    </details>
  </header>
  {#if audioBlocked}
    <p class="notice" role="alert">
      Your browser hasn't let sound start, so the drill can't run yet. Click anywhere on the page to
      try again. In Firefox, you can also allow audio for this site: click the icon at the left of
      the address bar, then set Autoplay to "Allow audio and video".
    </p>
  {/if}
  {#if storageNotice}
    <p class="notice" role="status">
      {storageNotice} <button onclick={() => (storageNotice = null)}>OK</button>
    </p>
  {/if}

  {#snippet frame(id: string)}
    {@const p = byId.get(id)!}
    {@const control = isControl.has(id)}
    <PanelFrame
      title={p.title}
      mix={control ? undefined : mixer[id]}
      onMix={(change) => Object.assign(mixer[id]!, change)}
      wide={!control && widePanels.has(id)}
      {arranging}
      dragOver={dragging !== null && dragging !== id && sameArea(dragging, id)}
      onMove={(by) => update(move(current, id, by, sameArea))}
      onHide={() => update(setShown(current, id, false))}
      onDragStart={() => (dragging = id)}
      onDragEnd={() => (dragging = null)}
      onDrop={() => {
        if (dragging && sameArea(dragging, id)) update(dropBefore(current, dragging, id));
        dragging = null;
      }}
    >
      {#if control}
        {@const Panel = controls.find((c) => c.id === id)!.panel}
        <Panel source={controller} settings={settings[id] as never} setSettings={setter(id)} />
      {:else}
        {@const m = modules.find((x) => x.id === id)!}
        {#if m.panel}
          {@const Panel = m.panel}
          <Panel
            source={controller.events}
            settings={settings[id] as never}
            setSettings={setter(id)}
          />
        {:else}
          <p class="muted">Sound only.</p>
        {/if}
      {/if}
    </PanelFrame>
  {/snippet}

  <main class="layout" class:solo={shownIn('controls').length === 0}>
    {#if shownIn('controls').length}
      <div class="controls">
        {#each shownIn('controls') as p (p.id)}{@render frame(p.id)}{/each}
      </div>
    {/if}
    <div class="modules">
      {#each shownIn('modules') as p (p.id)}{@render frame(p.id)}{/each}
      <details class="more" open={arranging}>
        <summary>Panels in this layout</summary>
        <div class="tiles">
          {#each current as p (p.id)}
            <label class:on={p.shown}>
              <input
                type="checkbox"
                checked={p.shown}
                onchange={(e) => update(setShown(current, p.id, e.currentTarget.checked))}
              />
              {byId.get(p.id)?.title}
            </label>
          {/each}
        </div>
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
    flex-wrap: wrap;
    align-items: center;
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
  .views {
    display: flex;
    gap: 0;
    margin-left: auto;
  }
  .views button {
    border-radius: 0;
    font-size: 0.85rem;
  }
  .views button:first-child {
    border-radius: 0.4rem 0 0 0.4rem;
  }
  .views button:last-child {
    border-radius: 0 0.4rem 0.4rem 0;
  }
  .arrange {
    font-size: 0.85rem;
  }
  .display {
    position: relative;
    font-size: 0.85rem;
  }
  .display summary {
    cursor: pointer;
    padding: 0.4rem 0.2rem;
  }
  .menu {
    position: absolute;
    right: 0;
    z-index: 2;
    display: grid;
    gap: 0.6rem;
    min-width: 14rem;
    padding: 0.8rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 0.6rem;
  }
  .menu label {
    display: grid;
    gap: 0.25rem;
  }
  .layout.solo {
    grid-template-columns: 1fr;
  }
  .stage {
    font-size: 1.25rem;
  }
  .stage .modules {
    grid-template-columns: repeat(auto-fit, minmax(24rem, 1fr));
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
  .more summary {
    cursor: pointer;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
    gap: 0.5rem;
    margin-top: 0.6rem;
  }
  .tiles label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: var(--surface);
    cursor: pointer;
  }
  .tiles label.on {
    border-color: var(--muted);
    color: var(--text);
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
