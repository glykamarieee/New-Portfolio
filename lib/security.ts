/**
 * What the browser may load on this site, and from where. Anything not listed is
 * refused, so a script or address that should not be here cannot run or send data.
 * A project's live site is added by itself from content/projects.ts.
 */
export function contentPolicy(live: string[], dev = false, library = ""): string {
  const sites = [...new Set(live.filter(Boolean).map((url) => new URL(url).origin))].join(" ");
  // The maps in Find My and SafeTrack: streets, satellite pictures and heights.
  const maps = "https://tiles.openfreemap.org https://server.arcgisonline.com https://s3.amazonaws.com/elevation-tiles-prod/";
  return [
    "default-src 'self'",
    // Pages are built ahead of time, so they cannot carry a one-time code for inline scripts.
    `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev ? " 'unsafe-eval'" : ""}${library}`,
    `style-src 'self' 'unsafe-inline'${library}`,
    `img-src 'self' data: blob: ${maps}${library}`,
    "font-src 'self' data:",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    `connect-src 'self' data: blob: ${maps} ${sites}${dev ? " ws:" : ""}`,
    `frame-src 'self' ${sites}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

/** The map inside the SafeTrack app. These two exact versions, and only on that app's pages. */
export const SAFETRACK_MAP = " https://unpkg.com/leaflet@1.9.4/dist/ https://unpkg.com/leaflet-rotate@0.2.8/dist/";

/** Sent with every page and file. */
export const securityHeaders = (live: string[], dev = false) => [
  { key: "Content-Security-Policy", value: contentPolicy(live, dev) },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // For older browsers that do not know frame-ancestors.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), midi=(), display-capture=()" },
];
