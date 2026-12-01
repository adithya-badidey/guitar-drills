<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createController } from '../core/controller';
  import { createAudioEngine, startTicker } from '../platform';
  import { controls, curricula, hiddenByDefault, instruments, modules } from './registry';
  import PanelFrame from './PanelFrame.svelte';

  const engine = createAudioEngine();
  const controller = createController({
    clock: engine,
    rng: Math.random,
    curricula,
    instruments,
    latency: () => engine.latency,
    onError: (error, event) => console.error(`A module failed on a ${event.type} event`, error),
  });

  // Each plug-in's settings, owned by the shell (saved in M2).
  const settings = $state<Record<string, Record<string, unknown>>>(
    Object.fromEntries(
      [...controls, ...modules].map((p) => [p.id, { ...(p.settings?.defaults ?? {}) }]),
    ),
  );
  const shown = $state<Record<string, boolean>>(
    Object.fromEntries(modules.map((m) => [m.id, !hiddenByDefault.has(m.id)])),
  );
  const setter = (id: string) => (change: object) => Object.assign(settings[id]!, change);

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
    ticker.stop();
    cancelAnimationFrame(frame);
    sounds.forEach((s) => s.part.dispose());
    controller.dispose();
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  });

  const version = __APP_VERSION__;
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

  <main class="layout">
    <div class="controls">
      {#each controls as c (c.id)}
        <PanelFrame title={c.title}>
          <c.panel
            source={controller}
            settings={settings[c.id] as never}
            setSettings={setter(c.id)}
          />
        </PanelFrame>
      {/each}
    </div>
    <div class="modules">
      {#each modules as m (m.id)}
        {#if m.panel && shown[m.id]}
          {@const Panel = m.panel}
          <PanelFrame title={m.title} channel={channelOf(m.id)}>
            <Panel
              source={controller.events}
              settings={settings[m.id] as never}
              setSettings={setter(m.id)}
            />
          </PanelFrame>
        {/if}
      {/each}
      <details class="more">
        <summary>Panels</summary>
        {#each modules as m (m.id)}
          {#if m.panel}
            <label><input type="checkbox" bind:checked={shown[m.id]} /> {m.title}</label>
          {/if}
        {/each}
      </details>
    </div>
  </main>
</div>

<style>
  .app {
    max-width: 72rem;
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
  .version {
    color: var(--muted);
    font-size: 0.8rem;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(16rem, 22rem) 1fr;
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
