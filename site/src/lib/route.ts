// Where everything goes on the two drawings: the road-trip map, and the small map in an item's popup.
import type { Checkpoint, GameMap, Item } from './catalogue.ts';

export type Point = { x: number; y: number };
export type Stop = Point & { n: number };

export const WIDTH = 1200, HEIGHT = 470;
const PAD = 62, APART = 62;

const span = (values: number[]) => ({ min: Math.min(...values), max: Math.max(...values), size: Math.max(...values) - Math.min(...values) });

/** Turns the map so its long side lies flat, with the game's y pointing down the page */
function turn(checkpoints: Checkpoint[]): (x: number, y: number) => Point {
  const tall = span(checkpoints.map(c => c.y)).size > span(checkpoints.map(c => c.x)).size;
  return (x, y) => (tall ? { x: y, y: -x } : { x, y: -y });
}

/** The checkpoints scaled to fill the map, with the ones that would overlap pushed apart */
export function layout(map: GameMap): Stop[] {
  const { checkpoints } = map;
  if (checkpoints.length === 1) return [{ n: checkpoints[0].n, x: WIDTH / 2, y: HEIGHT / 2 }];
  const turned = turn(checkpoints), flat = checkpoints.map(c => ({ n: c.n, ...turned(c.x, c.y) }));
  const xs = span(flat.map(p => p.x)), ys = span(flat.map(p => p.y));
  const scale = Math.min((WIDTH - 2 * PAD) / (xs.size || 1), (HEIGHT - 2 * PAD - 14) / (ys.size || 1));
  const left = (WIDTH - xs.size * scale) / 2, top = (HEIGHT - 14 - ys.size * scale) / 2;
  const stops = flat.map(p => ({ n: p.n, x: left + (p.x - xs.min) * scale, y: top + (p.y - ys.min) * scale }));

  for (let round = 0; round < 120; round++) {
    stops.forEach((a, i) => stops.slice(i + 1).forEach(b => {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      if (d >= APART) return;
      const push = (APART - d) / 2 / d;
      a.x -= dx * push;
      a.y -= dy * push;
      b.x += dx * push;
      b.y += dy * push;
    }));
    for (const p of stops) {
      p.x = Math.max(PAD - 20, Math.min(WIDTH - PAD + 20, p.x));
      p.y = Math.max(PAD - 24, Math.min(HEIGHT - PAD, p.y));
    }
  }
  return stops;
}

/** The road as one smooth piece from each stop to the next */
export function roadPieces(stops: Point[]): string[] {
  return stops.slice(0, -1).map((p1, i) => {
    const p0 = stops[i - 1] ?? p1, p2 = stops[i + 1], p3 = stops[i + 2] ?? p2;
    const c1 = `${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6}`, c2 = `${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6}`;
    return `M${p1.x},${p1.y} C${c1} ${c2} ${p2.x},${p2.y}`;
  });
}

/** The pieces joined into one line */
export const wholeRoad = (pieces: string[]) => pieces.map((p, i) => (i ? p.slice(p.indexOf(' ') + 1) : p)).join(' ');

/** Random numbers that come out the same for the same seed, so a map's scenery never moves */
function random(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hills, ponds and trees, with the trees kept off the road and the stops. `road` is points along the road */
export function scenery(map: GameMap, stops: Point[], road: Point[]) {
  const r = random(map.id.length * 7919 + map.checkpoints.length);
  const blob = (rx: number, rxMore: number, ry: number, ryMore: number) =>
    ({ cx: r() * WIDTH, cy: r() * HEIGHT, rx: rx + r() * rxMore, ry: ry + r() * ryMore });
  const hills = Array.from({ length: 7 }, () => blob(90, 160, 40, 70)), ponds = Array.from({ length: 2 }, () => blob(60, 90, 22, 30));
  const trees: (Point & { size: number })[] = [];
  for (let tries = 0; trees.length < 34 && tries < 600; tries++) {
    const x = 20 + r() * (WIDTH - 40), y = 30 + r() * (HEIGHT - 50), within = (d: number) => (p: Point) => Math.hypot(p.x - x, p.y - y) < d;
    if (stops.some(within(70)) || road.some(within(34))) continue;
    trees.push({ x, y, size: 0.8 + r() * 0.6 });
  }
  return { hills, ponds, trees };
}

export const SPOT_WIDTH = 480, SPOT_HEIGHT = 330, SPOT_PAD = 46;

/** The popup's map: one spot of an item, or all of them (`only` is null), with the checkpoints around them */
export function spotMap(map: GameMap, item: Item, only: number | null) {
  const turned = turn(map.checkpoints), metres = (c: Checkpoint) => turned(c.x / 100, c.y / 100);
  const spots = only === null ? item.spots : [item.spots[only]];
  const near = new Set(spots.flatMap(s => (s.stop % 2 ? [s.stop >> 1, (s.stop >> 1) + 1] : [s.stop >> 1])));
  const shown = [...spots.map(s => turned(s.x, s.y)), ...map.checkpoints.filter(c => near.has(c.n)).map(metres)];

  // never closer than 260 m across, or a single spot would show nothing but itself
  const wide = span(shown.map(p => p.x)), tall = span(shown.map(p => p.y)), least = 260;
  const width = Math.max(wide.size, least), height = Math.max(tall.size, (least * SPOT_HEIGHT) / SPOT_WIDTH);
  const scale = Math.min((SPOT_WIDTH - 2 * SPOT_PAD) / width, (SPOT_HEIGHT - 2 * SPOT_PAD) / height);
  const place = (p: Point): Point => ({
    x: SPOT_WIDTH / 2 + (p.x - (wide.min + wide.max) / 2) * scale,
    y: SPOT_HEIGHT / 2 + (p.y - (tall.min + tall.max) / 2) * scale,
  });

  const checkpoints = map.checkpoints.map(c => ({ n: c.n, ...place(metres(c)) }));
  const bar = [50, 100, 200, 500, 1000, 2000].find(m => m * scale > 60) ?? 1000;
  return {
    checkpoints,
    road: checkpoints.map((c, i) => `${i ? 'L' : 'M'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' '),
    pins: spots.map(s => place(turned(s.x, s.y))),
    bar: { length: bar * scale, label: bar >= 1000 ? `${bar / 1000} km` : `${bar} m` },
  };
}
