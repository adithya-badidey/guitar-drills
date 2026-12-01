<script lang="ts">
  import type { PanelProps } from '../../../core/plugin';
  import type { Controller } from '../../../core/controller';
  import { whatYouHear } from './hear';
  import { render } from './links';
  import type { LessonPanelSettings, Section } from './index';

  let { source, settings, setSettings }: PanelProps<Controller, LessonPanelSettings> = $props();
  const ctl = $derived(source.state);
  const lesson = $derived($ctl.lesson);
  const hear = $derived(whatYouHear($ctl.waiting?.view ?? $ctl.view));
  const links = $derived((lesson.links ?? []).map((l) => ({ kind: l.kind, ...render(l) })));
  const KINDS = [
    { kind: 'listen', title: 'Listen' },
    { kind: 'watch', title: 'Watch' },
    { kind: 'read', title: 'Read' },
  ] as const;

  const toggle = (section: Section, open: boolean) => {
    if (settings.open[section] !== open)
      setSettings({ open: { ...settings.open, [section]: open } });
  };
</script>

<label class="picker">
  <span class="label">Lesson</span>
  <select value={lesson.id} onchange={(e) => source.lesson(e.currentTarget.value)}>
    {#each $ctl.curricula as c (c.id)}
      <optgroup label={c.title}>
        {#each c.lessons as l (l.id)}<option value={l.id}>{l.title}</option>{/each}
      </optgroup>
    {/each}
  </select>
</label>
<p class="summary">{lesson.summary}</p>
{#if lesson.drills}<p class="length">{lesson.drills} drills, then the lesson stops.</p>{/if}

{#if lesson.steps?.length}
  <details open={settings.open.steps} ontoggle={(e) => toggle('steps', e.currentTarget.open)}>
    <summary>How to practise</summary>
    <ol>
      {#each lesson.steps as step, i (i)}<li>{step}</li>{/each}
    </ol>
  </details>
{/if}

{#if lesson.focus?.length}
  <details open={settings.open.focus} ontoggle={(e) => toggle('focus', e.currentTarget.open)}>
    <summary>Focus on</summary>
    <ul>
      {#each lesson.focus as point, i (i)}<li>{point}</li>{/each}
    </ul>
  </details>
{/if}

<details open={settings.open.hear} ontoggle={(e) => toggle('hear', e.currentTarget.open)}>
  <summary>What you’ll hear</summary>
  <ul>
    {#each hear as line, i (i)}<li>{line}</li>{/each}
  </ul>
</details>

{#if links.length}
  <details open={settings.open.links} ontoggle={(e) => toggle('links', e.currentTarget.open)}>
    <summary>Listen and learn</summary>
    {#each KINDS as k (k.kind)}
      {@const group = links.filter((l) => l.kind === k.kind)}
      {#if group.length}
        <h3>{k.title}</h3>
        <ul class="links">
          {#each group as l, i (i)}
            <li>
              <span class="name">{l.label}</span>
              <span class="targets">
                {#each l.links as target (target.url)}
                  <a href={target.url} target="_blank" rel="noopener noreferrer">{target.text}</a>
                {/each}
              </span>
            </li>
          {/each}
        </ul>
      {/if}
    {/each}
    <p class="note">Recordings and videos open as searches on YouTube or Spotify.</p>
  </details>
{/if}

<style>
  .picker {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .label {
    color: var(--muted);
    font-size: 0.8rem;
  }
  .length {
    margin: 0.3rem 0 0;
    color: var(--muted);
    font-size: 0.85rem;
  }
  .summary {
    margin: 0.6rem 0 0.2rem;
  }
  details {
    border-top: 1px solid var(--border);
    padding: 0.5rem 0 0.2rem;
    margin-top: 0.4rem;
  }
  summary {
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--muted);
  }
  details[open] summary {
    margin-bottom: 0.4rem;
  }
  ol,
  ul {
    margin: 0;
    padding-left: 1.2rem;
    display: grid;
    gap: 0.3rem;
  }
  h3 {
    margin: 0.5rem 0 0.25rem;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted);
  }
  .links {
    list-style: none;
    padding: 0;
  }
  .links li {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    justify-content: space-between;
  }
  .targets {
    display: flex;
    gap: 0.6rem;
    white-space: nowrap;
  }
  a {
    color: var(--focus);
    font-size: 0.85rem;
  }
  .note {
    margin: 0.5rem 0 0;
    font-size: 0.8rem;
    color: var(--muted);
  }
</style>
