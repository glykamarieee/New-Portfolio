/** Shareable addresses: /?app=safari&project=safetrack */

export interface Params {
  project?: string;
  item?: string;
  /** "live" shows a project's own website inside Safari. */
  view?: string;
}

const KEYS = ["project", "item", "view"] as const;
const SAFE = /^[\w .\-/&'+#]{1,80}$/;

export function appPath(app: string, params: Params = {}): string {
  const query = new URLSearchParams({ app });
  for (const key of KEYS) {
    const value = params[key];
    if (value) query.set(key, value);
  }
  return `/?${query}`;
}

export function parseLink(search: string, isKnown: (id: string) => boolean): { app: string; params: Params } | null {
  const query = new URLSearchParams(search);
  const app = query.get("app");
  if (!app || !isKnown(app)) return null;
  const params: Params = {};
  for (const key of KEYS) {
    const value = query.get(key);
    if (value && SAFE.test(value)) params[key] = value;
  }
  return { app, params };
}
