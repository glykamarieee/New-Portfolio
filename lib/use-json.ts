"use client";

import { useCallback, useEffect, useState } from "react";

/** Loads JSON from one of the site's own addresses, with a way to try again. */
export function useJson<T>(url: string) {
  const [state, setState] = useState<{ data: T | null; failed: boolean }>({ data: null, failed: false });
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const stop = new AbortController();
    fetch(url, { signal: stop.signal })
      .then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject(new Error(String(r.status)))))
      .then((data) => setState({ data, failed: false }))
      .catch(() => {
        if (!stop.signal.aborted) setState((s) => ({ ...s, failed: !s.data }));
      });
    return () => stop.abort();
  }, [url, turn]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, failed: false }));
    setTurn((t) => t + 1);
  }, []);
  return { ...state, retry };
}
