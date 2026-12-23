"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Loads JSON from one of the site's own addresses, with a way to try again.
 * With `every` (milliseconds) it is read again while the page is in sight, and
 * as soon as a visitor comes back to it.
 */
export function useJson<T>(url: string, every = 0) {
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

  useEffect(() => {
    if (!every) return;
    let last = Date.now();
    const look = () => {
      if (document.hidden || Date.now() - last < every) return;
      last = Date.now();
      setTurn((t) => t + 1);
    };
    const timer = window.setInterval(look, every / 8);
    document.addEventListener("visibilitychange", look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [every]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, failed: false }));
    setTurn((t) => t + 1);
  }, []);
  return { ...state, retry };
}
