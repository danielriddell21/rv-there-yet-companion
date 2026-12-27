// Reading a save, without a browser.
// Run: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { mapOf } from '../src/lib/catalogue.ts';
import { countFound, reached, readSave, stopState } from '../src/lib/save.ts';
import { fakeSave } from './fake-save.mjs';

const read = bytes => readSave(new Uint8Array(bytes).buffer, 'test.sav');
const mabutts = mapOf('mabutts');

test('a save gives what is found and how far each map was driven', () => {
  const save = read(fakeSave(['SM_Hat_Beanie', 'SM_Hat_Beret'], { 'Level.Mabutts': 9, 'Level.SnowLevel': 14 }));
  assert.equal(countFound(save, mabutts.items), 2);
  assert.deepEqual(['mabutts', 'snow', 'jungle'].map(id => reached(save, mapOf(id))), [9, 14, 0]);
});
test('the same from JSON, where names may be at the end of a path', () => {
  const json = { Hats: ['/Game/Hats/SM_Hat_Beanie.SM_Hat_Beanie'], CheckpointProgression: [{ Key: { TagName: 'Level.Mabutts' }, Value: 3 }] };
  const save = read(Buffer.from(JSON.stringify(json)));
  assert.equal(countFound(save, mabutts.items), 1);
  assert.equal(reached(save, mabutts), 3);
});
test('anything else is turned down with a reason', () => {
  assert.throws(() => read(Buffer.from('hello there')), /PlayerProgression--1\.sav/);
  assert.throws(() => read(Buffer.from('')), /PlayerProgression--1\.sav/);
  assert.throws(() => read(Buffer.from('{}')), /nothing in it/);
});
test('a stop is found, missing something, or still ahead', () => {
  const stop = 14, here = mabutts.items.filter(i => i.stops.includes(stop)).map(i => i.id); // checkpoint 7
  const state = (ids, far) => stopState(read(fakeSave(['SM_Hat_Beret', ...ids], { 'Level.Mabutts': far })), mabutts, stop);
  assert.ok(here.length > 1);
  assert.deepEqual(state([], 5), { state: 'ahead', got: 0, total: here.length });
  assert.equal(state([], 17).state, 'missing');
  assert.equal(state(here.slice(1), 5).state, 'missing');
  assert.equal(state(here, 17).state, 'found');
  assert.equal(stopState(null, mabutts, stop).state, 'ahead');
});
