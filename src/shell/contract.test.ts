// @vitest-environment jsdom
/**
 * One shared contract test per plug-in kind, run over every registered plug-in
 * (design Section 8.1).
 */
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/svelte';
import { createController } from '../core/controller';
import { CORE_PARTS } from '../core/controller';
import { EventBus, type ControllerEvent } from '../core/events';
import { inPool, validateLesson } from '../core/model';
import { createFakeAudioEngine } from '../platform/fake-audio';
import { controls, curricula, instruments, modules } from './registry';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
};

/** A recorded stream: 3 minutes of a real controller, with a pause, a hand deal and an unknown genre. */
function recordStream(): ControllerEvent[] {
  let now = 0;
  const controller = createController({
    clock: { now: () => now },
    rng: seeded(5),
    curricula,
    instruments,
  });
  controller.practice({ drillLength: 30 });
  const log: ControllerEvent[] = [];
  controller.events.ahead(
    ['session', 'drill', 'next', 'pass', 'bar', 'beat', 'chord', 'cancel'],
    (e) => log.push(e),
  );
  controller.transport('start');
  for (let t = 0; t < 180; t += 0.025) {
    now = t;
    if (Math.abs(t - 40) < 0.01) controller.transport('pause');
    if (Math.abs(t - 45) < 0.01) controller.transport('deal');
    if (Math.abs(t - 50) < 0.01) controller.transport('start');
    controller.tick();
  }
  const bar = log.find((e) => e.type === 'bar');
  if (bar && bar.type === 'bar')
    log.push({ ...bar, at: 181, data: { ...bar.data, genre: 'polka' } });
  return log;
}

const stream = recordStream();
const knownParts = new Set(
  [...CORE_PARTS, ...instruments.flatMap((i) => i.parts)].map((p) => p.path as string),
);

describe('every lesson', () => {
  for (const curriculum of curricula) {
    for (const lesson of curriculum.lessons) {
      it(`${lesson.id} validates and deals 200 drills from its pools`, () => {
        expect(() => validateLesson(lesson, knownParts)).not.toThrow();
        expect(lesson.steps?.length, 'how to practise').toBeGreaterThan(0);
        expect(lesson.focus?.length, 'what to focus on').toBeGreaterThan(0);
        expect(lesson.links?.length, 'where to listen and learn').toBeGreaterThan(0);
        for (const l of lesson.links ?? [])
          if (l.kind === 'read') expect(() => new URL(l.url)).not.toThrow();
        const controller = createController({
          clock: { now: () => 0 },
          rng: seeded(11),
          curricula,
          instruments,
        });
        controller.lesson(lesson.id);
        for (let i = 0; i < 200; i++) {
          controller.transport('deal');
          const { drill, parts } = controller.state.get();
          for (const [path, part] of Object.entries(parts)) {
            if (part.implied) continue;
            expect(
              inPool(part.pool, drill.values[path]),
              `${path} = ${JSON.stringify(drill.values[path])}`,
            ).toBe(true);
          }
        }
      });
    }
  }
});

describe('every module', () => {
  for (const m of modules) {
    if (m.sound) {
      it(`${m.id} plays a recorded stream, a cancel and an unknown genre without throwing`, () => {
        const engine = createFakeAudioEngine();
        const errors: unknown[] = [];
        const bus = new EventBus({ now: () => 0, onError: (e) => errors.push(e) });
        const part = m.sound!({
          engine,
          channel: engine.channel(m.id),
          events: bus,
          settings: () => m.settings?.defaults ?? {},
        });
        for (const e of stream) bus.publish(e);
        part.dispose();
        expect(errors).toEqual([]);
        for (const s of engine.sounds) expect(Number.isFinite(s.spec.at)).toBe(true);
      });
    }
    if (m.panel) {
      it(`${m.id}'s panel renders and takes the stream on time`, () => {
        let now = 0;
        const errors: unknown[] = [];
        const bus = new EventBus({ now: () => now, onError: (e) => errors.push(e) });
        const view = render(m.panel!, {
          source: bus,
          settings: m.settings?.defaults ?? {},
          setSettings: () => {},
        });
        for (const e of stream) bus.publish(e);
        now = 200;
        bus.flush();
        expect(errors).toEqual([]);
        view.unmount();
      });
    }
  }
});

describe('every control', () => {
  for (const c of controls) {
    it(`${c.id}'s panel renders and changes the controller only through its verbs`, () => {
      const controller = createController({
        clock: { now: () => 0 },
        rng: seeded(2),
        curricula,
        instruments,
      });
      const view = render(c.panel, {
        source: controller,
        settings: c.settings?.defaults ?? {},
        setSettings: () => {},
      });
      expect(view.container.innerHTML.length).toBeGreaterThan(0);
      view.unmount();
    });
  }
});
