// Every map, stop and collectible, put together from src/data (pulled from the game files, v1.4).
//
// A stop is a number k: even is checkpoint k/2 itself, odd is the road from checkpoint (k-1)/2 to the next one.
import names from '../data/names.json' with { type: 'json' };
import places from '../data/places.json' with { type: 'json' };
import ratings from '../data/ratings.json' with { type: 'json' };
import spots from '../data/spots.json' with { type: 'json' };
import tapes from '../data/tapes.json' with { type: 'json' };

export type MapId = 'mabutts' | 'snow' | 'jungle' | 'golf';
export type ItemType = 'hat' | 'glasses' | 'tape';
export type Rating = 'Confirmed' | 'High' | 'Medium' | 'Low';
export type Scenery = 'mesa' | 'pine' | 'palm' | 'flag';
export type Checkpoint = { n: number; x: number; y: number };
/** x and y in metres, and the stop it is at */
export type Spot = { x: number; y: number; stop: number };
export type Item = {
  id: string; name: string; type: ItemType; kind: string; stops: number[]; rating: Rating; starter: boolean; map: MapId; spots: Spot[];
};
export type GameMap = {
  id: MapId; name: string; short: string; tag: RegExp; scenery: Scenery; colour: string; saves: string | null; checkpoints: Checkpoint[]; items: Item[];
};

const TAPE = 'MSS_Music_Processed_Tape_';
const STARTER: Partial<Record<MapId, string[]>> = { mabutts: ['SM_Hat_Beret', 'SM_Glasses_01'] };

/** Where an item is, when the map files can't say */
export const NOTES: Record<string, string> = {
  MSS_Music_Processed_Tape_Music_TheMamaAndThePapa:
    'Locked in the treasure chest inside the sunken ship, between checkpoints 3 and 4. Bring the tyre gun and unscrew the chest.',
};

function item(map: MapId, id: string, stops: number[], starter: boolean): Item {
  const rating = ((ratings as Record<string, Record<string, string>>)[map]?.[id] ?? 'Medium') as Rating;
  const found = (spots as unknown as Record<string, Record<string, number[][]>>)[map]?.[id] ?? [];
  const base = { id, stops, rating, starter, map, spots: found.map(([x, y, stop]) => ({ x, y, stop })) };
  if (id.startsWith(TAPE)) {
    const key = id.slice(TAPE.length);
    const [name, kind] = (tapes as Record<string, string[]>)[key] ?? [key, 'Music'];
    return { ...base, name, type: 'tape', kind: kind + ' tape' };
  }
  const hat = id.startsWith('SM_Hat');
  return { ...base, name: (names as Record<string, string>)[id] ?? id, type: hat ? 'hat' : 'glasses', kind: hat ? 'Hat' : 'Glasses' };
}

function gameMap(map: Omit<GameMap, 'checkpoints' | 'items'>): GameMap {
  const place = places[map.id];
  return {
    ...map,
    checkpoints: place.checkpoints.map(([n, x, y]) => ({ n, x, y })),
    items: [
      ...(STARTER[map.id] ?? []).map(id => item(map.id, id, [], true)),
      ...Object.entries(place.items).map(([id, stops]) => item(map.id, id, stops, false)),
    ],
  };
}

export const MAPS: GameMap[] = [
  gameMap({ id: 'mabutts', name: 'Mabutts Valley', short: 'Mabutts', tag: /mabutt/i, scenery: 'mesa', colour: 'var(--rust)', saves: 'MV' }),
  gameMap({ id: 'snow', name: 'Mt. Yurbuttsk', short: 'Yurbuttsk', tag: /snow/i, scenery: 'pine', colour: 'var(--mustard)', saves: 'YB' }),
  gameMap({ id: 'jungle', name: 'St. Búttin Bay', short: 'Búttin Bay', tag: /jungle/i, scenery: 'palm', colour: 'var(--teal)', saves: 'SB' }),
  gameMap({ id: 'golf', name: 'Golf Heaven', short: 'Golf', tag: /golf/i, scenery: 'flag', colour: 'var(--ink)', saves: null }),
];

export const mapOf = (id: string) => MAPS.find(m => m.id === id) ?? MAPS[0];

/** The other maps a tape can also be found on */
export const alsoIn = (item: Item) =>
  item.type === 'tape' ? MAPS.filter(m => m.id !== item.map && m.items.some(i => i.id === item.id)).map(m => m.name) : [];

export const isRoad = (stop: number) => stop % 2 === 1;
export const checkpointOf = (stop: number) => stop >> 1;

export function stopExists(map: GameMap, stop: number) {
  const n = checkpointOf(stop), has = (n: number) => map.checkpoints.some(c => c.n === n);
  return has(n) && (!isRoad(stop) || has(n + 1));
}

const short = (n: number) => (n === 0 ? 'GO' : String(n));

/** For a small button: "At 3", "3 → 4" */
export function stopLabel(stop: number, map: GameMap) {
  if (map.checkpoints.length === 1) return 'Podium';
  const n = checkpointOf(stop);
  return isRoad(stop) ? `${short(n)} → ${n + 1}` : `At ${short(n)}`;
}

/** For a heading: "Checkpoint 3", "Between checkpoint 3 and 4" */
export function stopTitle(stop: number) {
  const n = checkpointOf(stop);
  if (isRoad(stop)) return `Between ${n === 0 ? 'the start' : 'checkpoint ' + n} and ${n + 1}`;
  return n === 0 ? 'Start' : `Checkpoint ${n}`;
}

/** The next stop with something at it, in either direction. null is the whole map, before the first and after the last */
export function nextStop(map: GameMap, from: number | null, by: 1 | -1): number | null {
  const stops = [...new Set(map.items.flatMap(i => i.stops))].sort((a, b) => a - b);
  const next = by > 0 ? stops.find(s => from === null || s > from) : stops.findLast(s => from === null || s < from);
  return next ?? null;
}

/** The download for a stop, or for the whole map. A stretch of road uses the checkpoint it starts from */
export function saveDownload(map: GameMap, stop: number | null) {
  if (!map.saves) return null;
  if (stop === null) return { href: `saves/${map.saves}-all.zip`, label: `all ${map.checkpoints.length}` };
  const n = checkpointOf(stop);
  const road = n === 0 ? 'start save' : `save ${n}`;
  return { href: `saves/${map.saves}-CP${String(n).padStart(2, '0')}.zip`, label: isRoad(stop) ? road : 'save' };
}
