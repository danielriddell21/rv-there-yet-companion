// A made-up PlayerProgression--1.sav: the names it holds, and the furthest checkpoint on each map
const text = s => {
  const chars = Buffer.from(s + '\0'), length = Buffer.alloc(4);
  length.writeInt32LE(chars.length);
  return Buffer.concat([length, chars]);
};
const number = n => {
  const b = Buffer.alloc(4);
  b.writeInt32LE(n);
  return b;
};

export const fakeSave = (ids, checkpoints) => Buffer.concat([
  Buffer.from('GVAS\0\0'), ...ids.map(text), ...Object.entries(checkpoints).flatMap(([tag, n]) => [text(tag), text('None'), number(n)]),
]);
