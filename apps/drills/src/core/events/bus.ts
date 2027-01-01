import {
  cancels,
  type ControllerEvent,
  type EventStream,
  type EventType,
  type Handler,
  type Time,
  type Unsubscribe,
} from './span';

interface Subscriber {
  readonly types: ReadonlySet<EventType>;
  readonly handler: Handler;
}

export interface EventBusOptions {
  /** the shared audio clock */
  readonly now: () => Time;
  /** the audio output's latency in seconds (Q-49) */
  readonly latency?: () => number;
  /** a handler that throws is reported and skipped; the others still run (FR-17) */
  readonly onError?: (error: unknown, event: ControllerEvent) => void;
}

/**
 * The event stream between the controller and the modules. The controller
 * publishes; `flush` delivers on-time events and is driven by the shell's
 * animation frame.
 */
export class EventBus implements EventStream {
  private readonly early: Subscriber[] = [];
  private readonly late: Subscriber[] = [];
  private queue: ControllerEvent[] = [];
  /** the latest event of each type heard so far */
  private readonly latest = new Map<EventType, ControllerEvent>();

  constructor(private readonly options: EventBusOptions) {}

  ahead<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe {
    return this.add(this.early, types, handler as unknown as Handler);
  }

  /**
   * A display that starts listening late (a panel shown or a layout switched
   * mid-drill) is first handed the latest event of each type it asks for, in
   * time order, so it starts up to date rather than blank.
   */
  onTime<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe {
    const off = this.add(this.late, types, handler as unknown as Handler);
    const wanted = new Set<EventType>(types);
    const replay = [...this.latest.values()]
      .filter((e) => wanted.has(e.type))
      .sort((a, b) => a.at - b.at);
    for (const event of replay) {
      try {
        (handler as unknown as (e: ControllerEvent) => void)(event);
      } catch (error) {
        this.options.onError?.(error, event);
      }
    }
    return off;
  }

  now(): Time {
    return this.options.now() - this.latency();
  }

  latency(): number {
    return this.options.latency?.() ?? 0;
  }

  publish(event: ControllerEvent): void {
    if (event.type === 'cancel') {
      this.queue = this.queue.filter((e) => !(e.at >= event.at && cancels(event, e.type)));
    }
    this.deliver(this.early, event);
    this.queue.push(event);
    this.queue.sort((a, b) => a.at - b.at);
  }

  /** Delivers every queued event that can now be heard. */
  flush(now: Time = this.options.now()): void {
    const heard = now - this.latency();
    while (this.queue.length && this.queue[0]!.at <= heard) {
      const event = this.queue.shift()!;
      this.latest.set(event.type, event);
      this.deliver(this.late, event);
    }
  }

  private add(list: Subscriber[], types: readonly EventType[], handler: Handler): Unsubscribe {
    const sub: Subscriber = { types: new Set(types), handler };
    list.push(sub);
    return () => {
      const i = list.indexOf(sub);
      if (i >= 0) list.splice(i, 1);
    };
  }

  private deliver(list: readonly Subscriber[], event: ControllerEvent): void {
    for (const sub of [...list]) {
      if (!sub.types.has(event.type)) continue;
      try {
        (sub.handler as (e: ControllerEvent) => void)(event);
      } catch (error) {
        this.options.onError?.(error, event);
      }
    }
  }
}
