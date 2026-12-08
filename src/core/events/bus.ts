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

  constructor(private readonly options: EventBusOptions) {}

  ahead<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe {
    return this.add(this.early, types, handler as unknown as Handler);
  }

  onTime<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe {
    return this.add(this.late, types, handler as unknown as Handler);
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
      this.deliver(this.late, this.queue.shift()!);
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
