"use client";

import { useMemo } from "react";
import { encode } from "uqr";

/** A QR code drawn as one path. Always dark on white, so any camera reads it. */
export function QrCode({ text, size = 132, label }: { text: string; size?: number; label: string }) {
  const { path, cells } = useMemo(() => {
    const { data, size: cells } = encode(text, { ecc: "L", border: 0 });
    return { cells, path: data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("") };
  }, [text]);
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${cells + 4} ${cells + 4}`} role="img" aria-label={label} shapeRendering="crispEdges" className="rounded-[8px] bg-white">
      <path d={path} fill="#111" />
    </svg>
  );
}
