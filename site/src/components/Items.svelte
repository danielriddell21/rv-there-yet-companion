<!-- The shelf: the items at the picked stop that pass the filters, by type -->
<script lang="ts">
  import type { Item, ItemType } from '../lib/catalogue.ts';
  import { countFound, isFound } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';
  import ItemCard from './ItemCard.svelte';

  const TITLES: [ItemType, string][] = [['hat', 'Hats'], ['glasses', 'Glasses'], ['tape', 'Cassette tapes']];

  const { map, stop, save, type, show } = $derived(tracker);
  const here = (item: Item) => stop === null || item.stops.includes(stop);
  const wanted = (item: Item) => (type === 'all' || type === item.type) && (show === 'all' || !save || (show === 'found') === isFound(save, item));
  const shelves = $derived(TITLES.map(([type, title]) => {
    const all = map.items.filter(i => i.type === type && here(i));
    return { type, title, items: all.filter(wanted), count: save ? `${countFound(save, all)} of ${all.length}` : `${all.length} total` };
  }).filter(s => s.items.length));
</script>

<div>
  {#each shelves as shelf (shelf.type)}
    <div class="section-h"><h3>{shelf.title}</h3><span class="label">{shelf.count}</span></div>
    <div class="grid">
      {#each shelf.items as item (`${map.id} ${item.id}`)}<ItemCard {item} {map} />{/each}
    </div>
  {:else}
    <div class="empty">
      {show === 'missing' && save ? 'Nothing missing here. Everything at this stop is yours.' : 'Nothing here matches these filters.'}
    </div>
  {/each}
</div>
