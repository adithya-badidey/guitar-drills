// Ticks in a Web Worker, which browsers slow down much less than a page in the background (D-10).
let timer: ReturnType<typeof setInterval> | undefined;
self.onmessage = (e: MessageEvent<{ interval: number } | 'stop'>) => {
  if (timer) clearInterval(timer);
  if (e.data !== 'stop') timer = setInterval(() => self.postMessage('tick'), e.data.interval);
};
