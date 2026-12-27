// The catalogue and where things are drawn, without a browser.
// Run: npm test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { alsoIn, mapOf, MAPS, nextStop, saveDownload, stopExists, stopLabel, stopTitle } from '../src/lib/catalogue.ts';
import { HEIGHT, layout, spotMap, WIDTH } from '../src/lib/route.ts';

const [mabutts, snow, jungle, golf] = MAPS;

test('every item has a name, a model, and stops that exist', () => {
  for (const map of MAPS) for (const item of map.items) {
    const model = item.type === 'tape' ? 'SM_MixTape_01' : item.id;
    assert.doesNotMatch(item.name, /^SM_|_/, item.id);
    assert.ok(fs.existsSync(new URL(`../public/models/${model}.json`, import.meta.url)), model);
    assert.ok(item.stops.every(s => stopExists(map, s)), item.id);
    assert.ok(item.spots.every(s => item.stops.includes(s.stop)), item.id);
  }
});
test('stops have the right words', () => {
  assert.deepEqual([0, 1, 6, 7].map(s => stopLabel(s, mabutts)), ['At GO', 'GO → 1', 'At 3', '3 → 4']);
  assert.deepEqual([0, 1, 6, 7].map(stopTitle), ['Start', 'Between the start and 1', 'Checkpoint 3', 'Between checkpoint 3 and 4']);
  assert.equal(stopLabel(0, golf), 'Podium');
});
test('stepping goes through every stop and back to the whole map', () => {
  for (const by of [1, -1]) {
    const seen = [];
    for (let s = nextStop(mabutts, null, by); s !== null; s = nextStop(mabutts, s, by)) seen.push(s);
    assert.deepEqual(new Set(seen), new Set(mabutts.items.flatMap(i => i.stops)));
    assert.equal(seen.length, new Set(seen).size);
  }
});
test('each stop has the right download', () => {
  assert.deepEqual(saveDownload(mabutts, null), { href: 'saves/MV-all.zip', label: 'all 18' });
  assert.deepEqual(saveDownload(snow, 28), { href: 'saves/YB-CP14.zip', label: 'save' });
  assert.deepEqual(saveDownload(jungle, 9), { href: 'saves/SB-CP04.zip', label: 'save 4' });
  assert.deepEqual(saveDownload(jungle, 1), { href: 'saves/SB-CP00.zip', label: 'start save' });
  assert.equal(saveDownload(golf, null), null);
});
test('an unknown map falls back to the first, and tapes know their other maps', () => {
  assert.equal(mapOf('nowhere'), mabutts);
  assert.ok(MAPS.some(m => m.items.some(i => alsoIn(i).length)));
});
test('stops fit on the map without covering each other', () => {
  for (const map of MAPS) {
    const stops = layout(map);
    stops.forEach((a, i) => {
      assert.ok(a.x > 0 && a.x < WIDTH && a.y > 0 && a.y < HEIGHT, `${map.id} ${a.n}`);
      for (const b of stops.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 48, `${map.id} ${a.n} and ${b.n}`);
    });
  }
});
test('every spot is inside its small map', () => {
  for (const map of MAPS) for (const item of map.items.filter(i => i.spots.length)) for (const only of [null, ...item.spots.keys()]) {
    const drawn = spotMap(map, item, only);
    assert.equal(drawn.pins.length, only === null ? item.spots.length : 1);
    assert.ok(drawn.pins.every(p => p.x >= 0 && p.x <= 480 && p.y >= 0 && p.y <= 330), item.id);
  }
});
