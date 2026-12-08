/** Calls `tick` about every 25 ms, from a Web Worker when one is available (D-10, R-2). */
export interface Ticker {
  stop(): void;
}

export function startTicker(tick: () => void, interval = 25): Ticker {
  try {
    const worker = new Worker(new URL('./ticker.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = tick;
    worker.postMessage({ interval });
    return {
      stop() {
        worker.postMessage('stop');
        worker.terminate();
      },
    };
  } catch {
    const id = setInterval(tick, interval);
    return { stop: () => clearInterval(id) };
  }
}
