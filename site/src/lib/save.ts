// Reads a save, and says what it holds: which collectibles are found and how far each map has been driven.
import type { GameMap, Item } from './catalogue.ts';

/** `tokens` is every name in the save, and an item is found when its id is one of them. `cps` is the furthest checkpoint, by the game's level tag */
export type Progress = { tokens: Set<string>; cps: Record<string, number>; file: string };
export type StopState = { state: 'found' | 'missing' | 'ahead'; got: number; total: number };

const LEVEL = [...'Level.'].map(c => c.charCodeAt(0));

function readSav(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer), text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (text(0, 4) !== 'GVAS') throw new Error('That isn’t an RV There Yet? save. Pick PlayerProgression--1.sav.');

  const tokens = new Set<string>();
  let run = '';
  for (const b of bytes) {
    if (b >= 32 && b < 127) run += String.fromCharCode(b);
    else {
      if (run.length >= 4) tokens.add(run);
      run = '';
    }
  }

  // a "Level.…" tag is followed by the string "None" (its length, 5, comes first) and then the furthest checkpoint
  const cps: Record<string, number> = {}, view = new DataView(buffer);
  for (let i = 0; i < bytes.length - LEVEL.length; i++) {
    if (!LEVEL.every((c, j) => bytes[i + j] === c)) continue;
    let end = i;
    while (end < bytes.length && bytes[end] !== 0) end++;
    const p = end + 1;
    if (p + 13 > bytes.length || view.getInt32(p, true) !== 5 || text(p + 4, p + 8) !== 'None') continue;
    const n = view.getInt32(p + 9, true);
    if (n >= 0 && n < 1000) cps[text(i, end)] = n;
  }
  return { tokens, cps };
}

/** A save turned into JSON by another tool */
function readJson(text: string) {
  const json = JSON.parse(text), tokens = new Set<string>(), cps: Record<string, number> = {};
  const walk = (x: unknown) => {
    if (typeof x === 'string') {
      tokens.add(x);
      const last = x.split(/[/.]/).pop();
      if (last) tokens.add(last);
    } else if (x && typeof x === 'object') Object.values(x).forEach(walk);
  };
  walk(json);
  for (const e of json.CheckpointProgression ?? []) {
    const tag = e?.Key?.TagName;
    if (tag && typeof e.Value === 'number') cps[tag] = e.Value;
  }
  if (!tokens.size) throw new Error('That JSON has nothing in it from RV There Yet?.');
  return { tokens, cps };
}

export function readSave(buffer: ArrayBuffer, file: string): Progress {
  const first = String.fromCharCode(new Uint8Array(buffer)[0] ?? 0);
  const read = first === '{' || first === '[' ? readJson(new TextDecoder().decode(buffer)) : readSav(buffer);
  return { ...read, file };
}

export const isFound = (save: Progress | null, item: Item) => !!save && save.tokens.has(item.id);
export const countFound = (save: Progress | null, items: Item[]) => items.filter(i => isFound(save, i)).length;

/** The furthest checkpoint reached on a map, or null with no save loaded */
export function reached(save: Progress | null, map: GameMap): number | null {
  if (!save) return null;
  return Object.entries(save.cps).find(([tag]) => map.tag.test(tag))?.[1] ?? 0;
}

export function stopState(save: Progress | null, map: GameMap, stop: number): StopState {
  const items = map.items.filter(i => i.stops.includes(stop)), got = countFound(save, items), total = items.length;
  const far = reached(save, map), n = stop >> 1;
  if (far === null) return { state: 'ahead', got, total };
  let there = stop % 2 ? n < far : n <= far;
  if (n === 0) there = far > 0 || got > 0; // a save says 0 for a map that was never opened
  if (there && got === total) return { state: 'found', got, total };
  return { state: there || got > 0 ? 'missing' : 'ahead', got, total };
}

export const STATE_COLOUR = { found: 'var(--go)', missing: 'var(--amber)', ahead: 'var(--grey)' };
