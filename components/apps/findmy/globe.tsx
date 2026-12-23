"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { sunAt, type City } from "@/lib/cities";
import { readCalm } from "@/lib/hooks";

/** Street map tiles: OpenFreeMap. Pictures: Esri. The library is MapLibre GL JS (BSD-3-Clause). */
const FOLDER = "/apps/safetrack/map/";
const PICTURES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const HEIGHTS = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

export type Look = "map" | "satellite";
type Spot = [lon: number, lat: number];
interface Camera { padding?: { left: number; top: number; right: number; bottom: number }; center?: Spot; zoom?: number; pitch?: number; bearing?: number; duration?: number; essential?: boolean; curve?: number }

/** The parts of MapLibre used here. */
interface Gl {
  on(event: string, run: (e: { error?: Error }) => void): void;
  once(event: string, run: () => void): void;
  remove(): void;
  resize(): void;
  setStyle(style: unknown, options?: { diff: boolean }): void;
  addSource(id: string, source: unknown): void;
  getSource(id: string): unknown;
  addLayer(layer: unknown, before?: string): void;
  getStyle(): { layers: { id: string; type: string }[] };
  setProjection(p: { type: string }): void;
  setTerrain(t: { source: string; exaggeration: number } | null): void;
  flyTo(to: Camera): void;
  easeTo(to: Camera): void;
  jumpTo(to: Camera): void;
  getZoom(): number;
  getPitch(): number;
}
interface GlPin { setLngLat(at: Spot): GlPin; addTo(map: Gl): GlPin; remove(): void }
interface Library {
  Map: new (options: Record<string, unknown>) => Gl;
  Marker: new (options: { element: HTMLElement; anchor?: string; offset?: [number, number]; subpixelPositioning?: boolean }) => GlPin;
}

let waiting: Promise<Library> | null = null;
function library(): Promise<Library> {
  waiting ??= new Promise<Library>((ok, no) => {
    const script = document.createElement("script");
    script.src = `${FOLDER}maplibre-gl.js`;
    script.onload = () => ok((window as unknown as { maplibregl: Library }).maplibregl);
    script.onerror = () => {
      waiting = null;
      no(new Error("The map did not load"));
    };
    document.head.append(script);
  });
  return waiting;
}

const RAD = Math.PI / 180;

/** The shortest way over the globe between two places. */
function arc([lonA, latA]: Spot, [lonB, latB]: Spot, steps = 72): Spot[] {
  const at = (lon: number, lat: number) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const [a, b] = [at(lonA, latA), at(lonB, latB)];
  const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  let before = lonA;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const [p, q] = [Math.sin((1 - i / steps) * angle) / Math.sin(angle), Math.sin((i / steps) * angle) / Math.sin(angle)];
    const [x, y, z] = [0, 1, 2].map((n) => p * a[n] + q * b[n]);
    let lon = Math.atan2(y, x) / RAD;
    // Keeps the line in one piece where the map's edges meet.
    while (lon - before > 180) lon -= 360;
    while (lon - before < -180) lon += 360;
    before = lon;
    return [lon, Math.atan2(z, Math.hypot(x, y)) / RAD];
  });
}

export function distance([lonA, latA]: Spot, [lonB, latB]: Spot): number {
  const h = Math.sin(((latB - latA) * RAD) / 2) ** 2 + Math.cos(latA * RAD) * Math.cos(latB * RAD) * Math.sin(((lonB - lonA) * RAD) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** The half of the Earth where the sun is down. */
function night(at: number): Spot[] {
  const sun = sunAt(at);
  const edge: Spot[] = [];
  for (let lon = -180; lon <= 180; lon += 3) edge.push([lon, Math.atan(-Math.cos((lon - sun.lon) * RAD) / Math.tan((sun.lat || 0.01) * RAD)) / RAD]);
  const pole = sun.lat > 0 ? -90 : 90;
  return [...edge, [180, pole], [-180, pole], edge[0]];
}

const ring = ([lon, lat]: Spot, km: number): Spot[] => Array.from({ length: 65 }, (_, i) => [lon + ((km / 111.3) * Math.cos((i * Math.PI) / 32)) / Math.cos(lat * RAD), lat + (km / 111.3) * Math.sin((i * Math.PI) / 32)]);
const area = (points: Spot[]) => ({ type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [points] } } });
const path = (points: Spot[]) => ({ type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: points } } });

async function styleOf(look: Look, dark: boolean) {
  const reply = await fetch(`${FOLDER}${look === "satellite" ? "hybrid" : dark ? "night" : "street"}.json`);
  if (!reply.ok) throw new Error(String(reply.status));
  const style = await reply.json();
  if (look === "satellite") {
    style.sources.pictures = { type: "raster", tiles: [PICTURES], tileSize: 256, maxzoom: 18 };
    style.layers.unshift({ id: "pictures", type: "raster", source: "pictures" });
  }
  style.projection = { type: "globe" };
  style.sky = { "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 0.9, 4, 0.7, 7, 0] };
  return style;
}

/** Everything drawn on top of the plain map. A new style starts empty, so it is added each time. */
function dress(gl: Gl, look: Look, dark: boolean, home: Spot, you: City | null) {
  // Someone who switches while the first map still loads has this done already.
  if (gl.getSource("gm-night")) return;
  const names = gl.getStyle().layers.find((l) => l.type === "symbol")?.id;
  gl.addSource("gm-night", area(night(Date.now())));
  gl.addLayer({ id: "gm-night", type: "fill", source: "gm-night", paint: { "fill-color": "#04102a", "fill-antialias": false, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 1, look === "satellite" ? 0.55 : 0.36, 4.5, 0] } }, names);
  gl.addSource("gm-city", area(ring(home, 11)));
  gl.addLayer({ id: "gm-city", type: "fill", source: "gm-city", paint: { "fill-color": "#1a73e8", "fill-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0, 8, 0.13, 13, 0.05] } }, names);
  gl.addLayer({ id: "gm-city-edge", type: "line", source: "gm-city", paint: { "line-color": look === "satellite" ? "#ffffff" : "#1a73e8", "line-width": 1.6, "line-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0, 8, 0.85] } }, names);
  if (you) {
    gl.addSource("gm-way", path(arc([you.lon, you.lat], home)));
    gl.addLayer({ id: "gm-way", type: "line", source: "gm-way", layout: { "line-cap": "round" }, paint: { "line-color": look === "satellite" || dark ? "#ffd166" : "#1a73e8", "line-width": 2.6, "line-dasharray": [0.1, 2], "line-opacity": ["interpolate", ["linear"], ["zoom"], 7, 1, 9, 0] } });
  }
  if (look === "map")
    gl.addLayer(
      {
        id: "gm-tall", type: "fill-extrusion", source: "osm", "source-layer": "building", minzoom: 14,
        paint: { "fill-extrusion-color": dark ? "#33404d" : "#dcdfe6", "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": 0.86 },
      },
      names,
    );
  else gl.addSource("gm-heights", { type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: 13, tiles: [HEIGHTS] });
}

export interface Pilot {
  zoom: (by: number) => void;
  /** "home" is the city, "both" shows the visitor as well. */
  show: (what: "home" | "country" | "both") => void;
  tilt: () => void;
}

/** A real map that starts as a globe in the dark and lands on the city. */
export function Globe({ home, you, look, dark, pad, label, pilot, onTilt, onFail, pin, youPin }: {
  home: Spot;
  you: City | null;
  look: Look;
  dark: boolean;
  /** Room taken on the left by the panel. */
  pad: number;
  label: string;
  pilot: React.RefObject<Pilot | null>;
  onTilt: (on: boolean) => void;
  onFail: () => void;
  pin: ReactNode;
  youPin: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Gl | null>(null);
  const [ready, setReady] = useState(false);
  const [spots] = useState(() => (typeof document === "undefined" ? null : { home: document.createElement("div"), you: document.createElement("div") }));
  const [drawn, setDrawn] = useState(false);
  const failed = useEffectEvent(onFail);
  const tilted = useEffectEvent(onTilt);
  const [lon, lat] = home;
  const looks = `${look}${dark ? " dark" : ""}`;
  const first = useRef(looks);

  const start = useEffectEvent(async (alive: () => boolean) => {
    const [gl, style] = await Promise.all([library(), styleOf(look, dark)]);
    if (!alive() || !box.current || !spots) return;
    const calm = readCalm();
    const made = new gl.Map({
      container: box.current,
      style,
      center: calm ? home : [you ? (you.lon + (Math.abs(you.lon - lon) > 180 ? (lon > you.lon ? 360 : -360) : 0) + lon) / 2 : lon - 34, 12],
      zoom: calm ? 10 : Math.min(2, Math.max(0.6, Math.log2(box.current.clientHeight / 300) + 0.7)),
      attributionControl: false,
      maxPitch: 75,
      fadeDuration: 160,
    });
    map.current = made;
    setReady(true);
    made.jumpTo({ padding: { left: pad, top: 0, right: 0, bottom: 0 } });
    const landing: Camera = { padding: { left: pad, top: 60, right: 0, bottom: 0 }, center: home, zoom: 10.4, pitch: 38, bearing: -16, duration: calm ? 0 : 5200, curve: 1.5, essential: true };
    made.once("load", () => {
      if (!alive()) return;
      dress(made, look, dark, home, you);
      setDrawn(true);
      if (!calm) window.setTimeout(() => alive() && made.flyTo(landing), 1500);
    });
    made.on("pitchend", () => tilted(made.getPitch() > 45));
    new gl.Marker({ element: spots.home, anchor: "bottom", subpixelPositioning: true }).setLngLat(home).addTo(made);
    if (you) new gl.Marker({ element: spots.you, anchor: "bottom", subpixelPositioning: true }).setLngLat([you.lon, you.lat]).addTo(made);
  });

  useEffect(() => {
    let live = true;
    start(() => live).catch(() => live && failed());
    return () => {
      live = false;
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Another look keeps the camera where it is. Picked while the map loads, it waits for it.
  useEffect(() => {
    const made = map.current;
    if (!ready || !made || first.current === looks) return;
    first.current = looks;
    let live = true;
    styleOf(look, dark).then((style) => {
      if (!live || !map.current) return;
      // The library cannot draw hills while it swaps styles.
      made.setTerrain(null);
      made.setStyle(style, { diff: false });
      made.once("style.load", () => {
        if (!live) return;
        dress(made, look, dark, [lon, lat], you);
        if (look === "satellite" && made.getPitch() > 45) made.setTerrain({ source: "gm-heights", exaggeration: 1.6 });
      });
    }, failed);
    return () => {
      live = false;
    };
  }, [ready, looks, look, dark, lon, lat, you]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(() => map.current?.resize());
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useImperativeHandle(pilot, () => {
    const move = (to: Camera) => {
      const calm = readCalm();
      map.current?.[calm ? "jumpTo" : "flyTo"]({ essential: true, padding: { left: pad, top: 60, right: 0, bottom: 0 }, ...to });
    };
    return {
      zoom: (by) => map.current?.easeTo({ zoom: map.current.getZoom() + by, duration: readCalm() ? 0 : 320 }),
      show: (what) => {
        if (what === "home") move({ center: [lon, lat], zoom: 10.4, pitch: 38, bearing: -16, duration: 2600 });
        else if (what === "country") move({ center: [122.4, 11.6], zoom: 4.7, pitch: 0, bearing: 0, duration: 2200 });
        else if (you) {
          const turn = Math.abs(you.lon - lon) > 180 ? (lon > you.lon ? 360 : -360) : 0;
          const far = distance([you.lon, you.lat], [lon, lat]);
          move({ center: [(you.lon + turn + lon) / 2, (you.lat + lat) / 2], zoom: Math.max(0.9, Math.log2(26000 / far)), pitch: 0, bearing: 0, duration: 2600 });
        }
      },
      tilt: () => {
        const made = map.current;
        if (!made) return;
        const up = made.getPitch() < 46;
        if (look === "satellite") made.setTerrain(up ? { source: "gm-heights", exaggeration: 1.6 } : null);
        made.easeTo({ pitch: up ? 66 : 0, bearing: up ? 28 : 0, duration: readCalm() ? 0 : 1100 });
      },
    };
  }, [look, pad, lon, lat, you]);

  return (
    <div className="space absolute inset-0 overflow-hidden bg-[#060b16]">
      <div ref={box} role="application" aria-label={label} className={`gl-map absolute inset-0 transition-opacity duration-700 ${drawn ? "" : "opacity-0"}`} />
      {spots && createPortal(pin, spots.home)}
      {spots && you && createPortal(youPin, spots.you)}
    </div>
  );
}
