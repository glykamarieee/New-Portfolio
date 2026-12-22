// Draws the map for Find My, centered on the city in content/profile.ts.
// Run `npm run map` after changing the city, and edit LABELS to suit.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoBounds, geoMercator } from "d3-geo";
import { feature } from "topojson-client";
import { profile } from "../content/profile.ts";

const SIZE = 1000; // The map is SIZE units wide...
const SPAN = 16; //   ...and covers this many degrees.
const EDGE = 500; //  Extra units drawn on every side, for panning.
// Points closer than this to a straight line are dropped. The coast around the
// pin keeps more detail, because that is where people zoom in.
const DETAIL = { near: 0.2, home: 0.55, others: 1.4 };

/** [name, latitude, longitude, kind, zoom at which it appears] */
const LABELS = [
  ["Philippines", 15.4, 124.6, "country", 0],
  ["Luzon", 16.9, 121.3, "island", 0],
  ["Mindanao", 7.75, 124.95, "island", 0],
  ["Palawan", 9.95, 118.75, "island", 0],
  ["Panay", 11.15, 122.45, "island", 2.6],
  ["Negros", 9.75, 122.8, "island", 2.6],
  ["Bohol", 9.85, 124.22, "island", 2.6],
  ["Leyte", 10.75, 124.88, "island", 2.6],
  ["Samar", 11.95, 125.1, "island", 2.6],
  ["Masbate", 12.2, 123.55, "island", 2.6],
  ["Philippine Sea", 13, 127.4, "sea", 0],
  ["Sulu Sea", 8.3, 120.6, "sea", 0],
  ["Visayan Sea", 11.55, 123.65, "sea", 4],
  ["Bohol Sea", 9.05, 124.35, "sea", 4],
  ["Manila", 14.5995, 120.9842, "city", 0],
  ["Davao City", 7.1907, 125.4553, "city", 0],
  ["Baguio", 16.4023, 120.596, "city", 1.8],
  ["Zamboanga City", 6.9214, 122.079, "city", 1.8],
  ["Puerto Princesa", 9.7392, 118.7353, "city", 1.8],
  ["Legazpi", 13.1391, 123.7438, "city", 1.8],
  ["Iloilo City", 10.7202, 122.5621, "city", 2.2],
  ["Bacolod", 10.6765, 122.9509, "city", 4.5],
  ["Tacloban", 11.2433, 125.0039, "city", 2.2],
  ["Tagbilaran", 9.65, 123.85, "city", 4.5],
  ["Dumaguete", 9.3068, 123.3054, "city", 4.5],
  ["Cagayan de Oro", 8.4542, 124.6319, "city", 2.2],
];

const project = geoMercator()
  .center([profile.longitude, profile.latitude])
  .scale(SIZE / ((SPAN * Math.PI) / 180))
  .translate([SIZE / 2, SIZE / 2])
  .clipExtent([[-EDGE, -EDGE], [SIZE + EDGE, SIZE + EDGE]]);

const world = JSON.parse(readFileSync(createRequire(import.meta.url).resolve("world-atlas/countries-10m.json"), "utf8"));
const countries = feature(world, world.objects.countries).features;

/** Projects a shape and keeps the rings that end up on the map. */
function rings(shape) {
  const out = [];
  let ring = null;
  const stream = project.stream({
    point: (x, y) => ring?.push([x, y]),
    lineStart: () => (ring = []),
    lineEnd: () => ring?.length > 2 && out.push(ring),
    polygonStart() {},
    polygonEnd() {},
    sphere() {},
  });
  const polygons = shape.geometry.type === "Polygon" ? [shape.geometry.coordinates] : shape.geometry.coordinates;
  for (const polygon of polygons) {
    stream.polygonStart();
    for (const line of polygon) {
      stream.lineStart();
      for (const [lon, lat] of line.slice(0, -1)) stream.point(lon, lat);
      stream.lineEnd();
    }
    stream.polygonEnd();
  }
  return out;
}

/** Douglas–Peucker: drops points that do not change the shape. */
function thin(points, detail) {
  if (points.length < 4) return points;
  const [a, b] = [points[0], points.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let far = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - points[i][1]) - (a[0] - points[i][0]) * (b[1] - a[1])) / length;
    if (d > far) [far, at] = [d, i];
  }
  return far <= detail ? [a, b] : [...thin(points.slice(0, at + 1), detail).slice(0, -1), ...thin(points.slice(at), detail)];
}

const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0) / 2);
const near = (ring) => ring.some(([x, y]) => Math.hypot(x - SIZE / 2, y - SIZE / 2) < 75);
const round = (n) => Math.round(n * 10) / 10;

function path(shapes, kind) {
  let out = "";
  for (const ring of shapes.flatMap(rings)) {
    // Specks only matter close to the pin.
    const detail = near(ring) ? DETAIL.near : DETAIL[kind];
    if (area(ring) < detail * (near(ring) ? 0.6 : 4)) continue;
    const half = Math.floor(ring.length / 2);
    const points = [...thin(ring.slice(0, half + 1), detail).slice(0, -1), ...thin([...ring.slice(half), ring[0]], detail).slice(0, -1)];
    let [px, py] = points[0].map(round);
    out += `M${px} ${py}l`;
    out += points.slice(1).map(([x, y]) => {
      const [dx, dy] = [round(round(x) - px), round(round(y) - py)];
      [px, py] = [round(x), round(y)];
      return `${dx} ${dy}`;
    }).join(" ");
    out += "Z";
  }
  return out.replace(/ -/g, "-").replace(/(^|[^\d])0\./g, "$1.");
}

/**
 * Only countries that reach the map. This also skips shapes that are broken in
 * the source data (the Maldives cover the whole globe) and would fill it.
 */
const reach = SPAN * (0.5 + EDGE / SIZE);
const nearby = (c) => {
  const [[west, south], [east, north]] = geoBounds(c);
  return west <= east && east - west < 180 && west < profile.longitude + reach && east > profile.longitude - reach && south < profile.latitude + reach && north > profile.latitude - reach;
};

const home = countries.filter((c) => c.properties.name === profile.country);
if (!home.length) throw new Error(`"${profile.country}" is not a country name in the map data.`);

const map = {
  city: profile.city,
  size: SIZE,
  /** Map units in one kilometer, at the pin. */
  km: Number((SIZE / SPAN / (111.32 * Math.cos((profile.latitude * Math.PI) / 180))).toFixed(4)),
  home: path(home, "home"),
  others: path(countries.filter((c) => !home.includes(c) && nearby(c)), "others"),
  labels: LABELS.map(([name, lat, lon, kind, from]) => {
    const [x, y] = project([lon, lat]);
    return { name, kind, from, x: round(x), y: round(y) };
  }),
};
writeFileSync(new URL("../lib/map.json", import.meta.url), JSON.stringify(map));
console.log(`lib/map.json: ${Math.round(JSON.stringify(map).length / 1024)} KB, centered on ${profile.city}`);
