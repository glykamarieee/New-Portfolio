/**
 * Google's free models are often busy, and a busy one can take five seconds to
 * say so. So the best model gets a short head start, and if it has not begun to
 * answer by then the next one starts too. The first to speak gives the whole
 * answer, and the others are stopped.
 */
export interface Runner<T> {
  start: (signal: AbortSignal) => Promise<AsyncIterable<T>>;
  /** Called when this one refuses, or ends without a word. */
  failed: (error: unknown) => void;
}

interface Race<T> {
  runners: Runner<T>[];
  /** Whether this is part of the answer. It may throw, which counts as refusing. */
  speaks: (event: T) => boolean;
  /** Milliseconds before the next one starts as well. */
  headStart: number;
  signal: AbortSignal;
}

export function firstToSpeak<T>({ runners, speaks, headStart, signal }: Race<T>): Promise<{ winner: number; events: AsyncIterable<T> }> {
  return new Promise((resolve, reject) => {
    const own = runners.map(() => new AbortController());
    let started = 0;
    let running = 0;
    let over = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (winner?: number) => {
      over = true;
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      own.forEach((c, i) => i !== winner && c.abort());
    };
    const stop = () => {
      if (over) return;
      finish();
      reject(signal.reason);
    };
    const next = () => {
      clearTimeout(timer);
      if (over || started === runners.length) return;
      const i = started++;
      running++;
      if (started < runners.length) timer = setTimeout(next, headStart);
      void run(i);
    };
    const run = async (i: number) => {
      try {
        const events = (await runners[i].start(AbortSignal.any([signal, own[i].signal])))[Symbol.asyncIterator]();
        const held: T[] = [];
        for (;;) {
          const { done, value } = await events.next();
          if (over) return;
          if (done) throw new Error("ended without a word");
          held.push(value);
          if (speaks(value)) break;
        }
        finish(i);
        resolve({ winner: i, events: after(held, events) });
      } catch (error) {
        if (over) return;
        runners[i].failed(error);
        running--;
        if (started < runners.length) return next();
        if (running) return;
        finish();
        reject(error);
      }
    };

    signal.addEventListener("abort", stop, { once: true });
    if (signal.aborted) stop();
    else next();
  });
}

/** What was heard so far, then the rest as it comes. */
async function* after<T>(held: T[], rest: AsyncIterator<T>): AsyncGenerator<T> {
  yield* held;
  for (;;) {
    const { done, value } = await rest.next();
    if (done) return;
    yield value;
  }
}
