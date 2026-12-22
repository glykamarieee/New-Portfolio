import type { ReactNode } from "react";

/** Interface glyphs, drawn on a 20-unit grid with one 1.5 stroke. */
const shapes = {
  search: <path d="M13.2 13.2 17 17M14.5 8.75a5.75 5.75 0 1 1-11.5 0 5.75 5.75 0 0 1 11.5 0Z" />,
  left: <path d="m12 4.5-5.5 5.5 5.5 5.5" />,
  right: <path d="m8 4.5 5.5 5.5L8 15.5" />,
  down: <path d="m4.5 7.5 5.5 5.5 5.5-5.5" />,
  up: <path d="m4.5 12.5 5.5-5.5 5.5 5.5" />,
  updown: <path d="m7 7.5 3-3 3 3M7 12.5l3 3 3-3" />,
  sidebar: <path d="M5 4h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 4v12M5 7h1M5 9.5h1" />,
  grid: <path d="M4 4h4.5v4.5H4zM11.5 4H16v4.5h-4.5zM4 11.5h4.5V16H4zM11.5 11.5H16V16h-4.5z" />,
  list: <path d="M7.5 5.5H17M7.5 10H17M7.5 14.5H17M3.5 5.5h.6M3.5 10h.6M3.5 14.5h.6" />,
  columns: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4ZM7.7 4v12M12.3 4v12" />,
  share: <path d="M10 12V2.8M6.8 5.7 10 2.5l3.2 3.2M6.5 8.5H5.2A1.2 1.2 0 0 0 4 9.7v6.1A1.2 1.2 0 0 0 5.2 17h9.6a1.2 1.2 0 0 0 1.2-1.2V9.7a1.2 1.2 0 0 0-1.2-1.2h-1.3" />,
  compose: <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16h9a1.5 1.5 0 0 0 1.5-1.5V10M8 12l.6-2.6L15.3 2.7a1.2 1.2 0 0 1 1.7 0l.3.3a1.2 1.2 0 0 1 0 1.7L10.6 11.4 8 12Z" />,
  send: <path d="M17 3 9 11M17 3l-4.8 14L9 11 3 7.8 17 3Z" />,
  sendup: <path d="M10 16V4.5M5 9.2l5-5 5 5" strokeWidth={2} />,
  plus: <path d="M10 4v12M4 10h12" />,
  minus: <path d="M4 10h12" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  check: <path d="m4 10.5 4 4L16 6" strokeWidth={1.9} />,
  download: <path d="M10 3v9.5M6.5 9.2 10 12.7l3.5-3.5M4 16.5h12" />,
  print: <path d="M6 7V3.5h8V7M6 14H4.5A1.5 1.5 0 0 1 3 12.5v-4A1.5 1.5 0 0 1 4.5 7h11A1.5 1.5 0 0 1 17 8.5v4a1.5 1.5 0 0 1-1.5 1.5H14M6 11.5h8v5H6z" />,
  zoomin: <path d="M13.2 13.2 17 17M14.5 8.75a5.75 5.75 0 1 1-11.5 0 5.75 5.75 0 0 1 11.5 0ZM8.75 6.5V11M6.5 8.75H11" />,
  zoomout: <path d="M13.2 13.2 17 17M14.5 8.75a5.75 5.75 0 1 1-11.5 0 5.75 5.75 0 0 1 11.5 0ZM6.5 8.75H11" />,
  play: <path d="M6.5 4.2v11.6a.6.6 0 0 0 .9.5l9-5.8a.6.6 0 0 0 0-1L7.4 3.7a.6.6 0 0 0-.9.5Z" fill="currentColor" />,
  pause: <path d="M6 4h2.5v12H6zM11.5 4H14v12h-2.5z" fill="currentColor" />,
  stepforward: <path d="M5 4.5v11l7-5.5-7-5.5ZM15 4.5v11" fill="currentColor" />,
  stepback: <path d="M15 4.5v11L8 10l7-5.5ZM5 4.5v11" fill="currentColor" />,
  tostart: <path d="M4 4v12M10.5 4.5v11L5.5 10l5-5.5ZM16.5 4.5v11l-5-5.5 5-5.5Z" fill="currentColor" />,
  volume: <path d="M3 8v4h2.7L10 15.5v-11L5.7 8H3ZM12.8 7.5a3.6 3.6 0 0 1 0 5M14.9 5.2a6.8 6.8 0 0 1 0 9.6" />,
  mute: <path d="M3 8v4h2.7L10 15.5v-11L5.7 8H3ZM13 8l4 4M17 8l-4 4" />,
  moon: <path d="M16.5 12A7 7 0 0 1 8 3.5 7 7 0 1 0 16.5 12Z" />,
  sun: <path d="M13.2 10a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0ZM10 2.5v1.7M10 15.8v1.7M2.5 10h1.7M15.8 10h1.7M4.7 4.7l1.2 1.2M14.1 14.1l1.2 1.2M15.3 4.7l-1.2 1.2M5.9 14.1l-1.2 1.2" />,
  wifi: <path d="M2.5 7.7a11 11 0 0 1 15 0M5 10.6a7.3 7.3 0 0 1 10 0M7.5 13.4a3.7 3.7 0 0 1 5 0M10 16h.01" strokeWidth={1.7} />,
  wifioff: <path d="M2.5 7.7a11 11 0 0 1 3.6-2.3M9 4.8a11 11 0 0 1 8.5 2.9M5 10.6a7.3 7.3 0 0 1 3.5-1.9M7.5 13.4a3.7 3.7 0 0 1 5 0M10 16h.01M3.5 3.5l13 13" strokeWidth={1.6} />,
  control: (
    <>
      <path d="M6.5 3.5h7a3 3 0 0 1 0 6h-7a3 3 0 0 1 0-6ZM6.5 11.5h7a3 3 0 0 1 0 6h-7a3 3 0 0 1 0-6Z" />
      <circle cx="6.6" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="13.4" cy="14.5" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  stop: <rect x="5.5" y="5.5" width="9" height="9" rx="1.8" fill="currentColor" stroke="none" />,
  assistant: (
    <>
      <path d="M4.7 3.5h10.6A1.7 1.7 0 0 1 17 5.2v6.6a1.7 1.7 0 0 1-1.7 1.7h-4.5L7.2 16.7v-3.2H4.7A1.7 1.7 0 0 1 3 11.8V5.2a1.7 1.7 0 0 1 1.7-1.7Z" />
      <path d="M10 5.7c.3 1.7 1 2.4 2.7 2.8-1.7.4-2.4 1.1-2.7 2.8-.3-1.7-1-2.4-2.7-2.8 1.7-.4 2.4-1.1 2.7-2.8Z" fill="currentColor" stroke="none" />
    </>
  ),
  lock: <path d="M5.5 9h9A1.5 1.5 0 0 1 16 10.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 15.5v-5A1.5 1.5 0 0 1 5.5 9ZM6.7 9V6.3a3.3 3.3 0 0 1 6.6 0V9" />,
  external: <path d="M8 5H5a1.5 1.5 0 0 0-1.5 1.5V15A1.5 1.5 0 0 0 5 16.5h8.5A1.5 1.5 0 0 0 15 15v-3M11.5 3.5h5v5M16.5 3.5 9.5 10.5" />,
  copy: <path d="M7.5 7h7A1.5 1.5 0 0 1 16 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 6 15.5v-7A1.5 1.5 0 0 1 7.5 7ZM13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13H6" />,
  info: <path d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM10 9.3V13.5M10 6.6h.01" />,
  trash: <path d="M4 5.5h12M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.7 10a1.5 1.5 0 0 0 1.5 1.5h4.6a1.5 1.5 0 0 0 1.5-1.5l.7-10M8.3 8.5l.2 5.5M11.7 8.5l-.2 5.5" />,
  video: <path d="M4 5.5h7A1.5 1.5 0 0 1 12.5 7v6a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 13V7A1.5 1.5 0 0 1 4 5.5ZM12.5 9l5-2.7v7.4l-5-2.7" />,
  pin: <path d="M15.5 8.3c0 3.7-5.5 9.2-5.5 9.2s-5.5-5.5-5.5-9.2a5.5 5.5 0 0 1 11 0ZM11.8 8.3a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0Z" />,
  calendar: <path d="M4.5 4.5h11A1.5 1.5 0 0 1 17 6v9.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15.5V6a1.5 1.5 0 0 1 1.5-1.5ZM3 8.5h14M6.7 3v3M13.3 3v3" />,
  person: <path d="M13 6.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 17c.4-3.3 2.8-5 6-5s5.6 1.7 6 5" />,
  star: <path d="m10 3 2.1 4.5 4.9.6-3.6 3.4.9 4.9L10 14l-4.3 2.4.9-4.9L3 8.1l4.9-.6L10 3Z" />,
  globe: <path d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM3.3 8h13.4M3.3 12h13.4M10 3c2 2 2.9 4.4 2.9 7s-.9 5-2.9 7c-2-2-2.9-4.4-2.9-7S8 5 10 3Z" />,
  reload: <path d="M16 10a6 6 0 1 1-1.9-4.4M14.5 2.5v3.4h-3.4" />,
  folder: <path d="M3 6a1.5 1.5 0 0 1 1.5-1.5h3.2l1.8 2h6A1.5 1.5 0 0 1 17 8v6.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5V6Z" />,
  doc: <path d="M5.5 3h6L15.5 7v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM11.5 3v4h4" />,
  image: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4ZM3 13.5l3.7-3.7 3 3 2.3-2.3 5 5M12.7 7.5h.01" />,
  film: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4ZM6.7 4v12M13.3 4v12M3 8h3.7M3 12h3.7M13.3 8H17M13.3 12H17" />,
  code: <path d="M7 6 3 10l4 4M13 6l4 4-4 4M11.5 4l-3 12" />,
  terminal: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4ZM6 8l2.3 2L6 12M10 12.5h3.5" />,
  branch: <path d="M6 6.5v7M6 6.5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM6 16.9a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM14 8.5a1.7 1.7 0 1 0 0-3.4 1.7 1.7 0 0 0 0 3.4ZM14 8.5c0 3-3.5 3-8 5" />,
  blocks: <path d="M3.5 9.5h7v7h-7zM10.5 9.5v7h6v-7h-6ZM3.5 3.5h7v6h-7zM12.7 2.8l4.5 4.5" />,
  files: <path d="M7.5 3h5L16 6.5v6a1 1 0 0 1-1 1H7.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM12.5 3v3.5H16M6.5 6.5H5a1 1 0 0 0-1 1V16a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-2.5" />,
  gear: <path d="M12.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8.7 3h2.6l.4 2 1.5.9 2-.7 1.3 2.3-1.6 1.3v2.4l1.6 1.3-1.3 2.3-2-.7-1.5.9-.4 2H8.7l-.4-2-1.5-.9-2 .7-1.3-2.3 1.6-1.3V8.8L3.5 7.5l1.3-2.3 2 .7L8.3 5l.4-2Z" />,
  clock: <path d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM10 6v4.2l2.7 1.6" />,
  home: <path d="m3 9.5 7-6 7 6M5 8v7.5A1 1 0 0 0 6 16.5h2.5v-4h3v4H14a1 1 0 0 0 1-1V8" />,
  cut: <path d="M7.5 5.7a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0ZM7.5 14.3a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0ZM7.2 7.1 17 14.5M7.2 12.9 17 5.5" />,
  color: <path d="M10 3a7 7 0 1 0 0 14c1.2 0 1.7-.8 1.7-1.6 0-1.1-1-1.4-1-2.4 0-.8.6-1.4 1.5-1.4h1.7c1.7 0 3.1-1.3 3.1-3.2C17 5.2 13.9 3 10 3ZM6.7 9.5h.01M8.5 6.5h.01M12 6.5h.01" />,
  sound: <path d="M3 9v2M6 6v8M9 3.5v13M12 7v6M15 5v10M17.5 9v2" />,
  motion: <path d="M3 16c5 0 4.5-12 14-12M3 16h.01M17 4h.01" />,
  expand: <path d="M12 3.5h4.5V8M8 16.5H3.5V12M16.5 3.5 11.5 8.5M3.5 16.5l5-5" />,
  shrink: <path d="M16.5 8H12V3.5M3.5 12H8v4.5M12 8l5-5M8 12l-5 5" />,
  mail: <path d="M4.5 4.5h11A1.5 1.5 0 0 1 17 6v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14V6a1.5 1.5 0 0 1 1.5-1.5ZM3.3 5.3 10 10.7l6.7-5.4" />,
  link: <path d="M8.3 11.7a3 3 0 0 0 4.3 0l2.9-2.9a3 3 0 0 0-4.3-4.3l-1 1M11.7 8.3a3 3 0 0 0-4.3 0l-2.9 2.9a3 3 0 0 0 4.3 4.3l1-1" />,
  layout: <path d="M4.5 4h11A1.5 1.5 0 0 1 17 5.5v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9A1.5 1.5 0 0 1 4.5 4ZM3 8h14M8 8v8" />,
  pass: <path d="M4.5 5h11A1.5 1.5 0 0 1 17 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 13.5v-7A1.5 1.5 0 0 1 4.5 5ZM3 8.5h14M6 12h3" />,
  bolt: <path d="M11 3 5 11.3h4.2L8.5 17l6.5-8.5h-4.3L11 3Z" />,
  restore: <path d="M4 10a6 6 0 1 0 1.9-4.4M5.5 2.5v3.4h3.4" />,
  book: <path d="M10 5.5C8.5 4.3 6.3 4 3.5 4v11c2.8 0 5 .3 6.5 1.5 1.5-1.2 3.7-1.5 6.5-1.5V4c-2.8 0-5 .3-6.5 1.5ZM10 5.5v11" />,
  accessibility: <path d="M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM6.7 8.3l3.3.7 3.3-.7M10 9v2.5M10 11.5 8.3 14.5M10 11.5l1.7 3M10 6.3h.01" />,
  dots: <path d="M5 10h.01M10 10h.01M15 10h.01" strokeWidth={2.4} />,
} satisfies Record<string, ReactNode>;

export type GlyphName = keyof typeof shapes;

export function Glyph({ name, size = 16, className }: { name: GlyphName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ flex: "none" }}
    >
      {shapes[name]}
    </svg>
  );
}

export function Monogram({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size * 1.6}
      height={size}
      viewBox="0 0 32 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.7}
      strokeLinecap="butt"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ flex: "none" }}
    >
      <path d="M13.9 5.4A7 7 0 1 0 15.2 11.35V9.95H8.8" />
      <path d="M19.35 17V4.6L24.8 12.2L30.25 4.6V17" />
    </svg>
  );
}
