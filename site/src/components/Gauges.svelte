<!-- Beside the map: cosmetics and tapes found, and checkpoints reached -->
<script lang="ts">
  import type { Item } from '../lib/catalogue.ts';
  import { countFound, reached } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';

  type Gauge = { label: string; got: number | null; total: number; sub: string };
  const WAITING = 'Load a save to count';

  const gauges = $derived.by((): Gauge[] => {
    const { map, save } = tracker;
    const items = (label: string, of: Item[], left: string, none: string): Gauge => {
      if (!of.length) return { label, got: null, total: 0, sub: none };
      const got = countFound(save, of);
      return { label, got: save && got, total: of.length, sub: save ? `${of.length - got} ${left}` : WAITING };
    };
    const last = map.checkpoints[map.checkpoints.length - 1].n, far = reached(save, map);
    const sofar = far !== null && far >= last ? 'All reached' : 'Furthest reached';
    return [
      items('Cosmetics', map.items.filter(i => i.type !== 'tape'), 'still to find', ''),
      items('Cassette tapes', map.items.filter(i => i.type === 'tape'), 'still to hear', 'No tapes here'),
      last > 0
        ? { label: 'Checkpoints', got: far, total: last, sub: save ? sofar : WAITING }
        : { label: 'Checkpoints', got: null, total: 0, sub: 'No checkpoints here' },
    ];
  });
</script>

<aside class="side">
  {#each gauges as { label, got, total, sub } (label)}
    <div class="gauge">
      <span class="label">{label}</span>
      <div class="v">{got ?? '–'}<small>{` / ${total}`}</small></div>
      <div class="bar"><i class={{ done: got !== null && got >= total }} style:width="{got === null ? 0 : Math.round((got / total) * 100)}%"></i></div>
      <span class="sub">{sub}</span>
    </div>
  {/each}
</aside>
