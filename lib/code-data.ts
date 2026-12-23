import type { CodeData } from "./code";

let loading: Promise<CodeData> | null = null;

/** The code samples, fetched once and only when something shows them. */
export function loadCode(): Promise<CodeData> {
  loading ??= fetch("/code.json").then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<CodeData>;
  });
  loading.catch(() => (loading = null));
  return loading;
}
