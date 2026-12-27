<!-- One collectible on the shelf. The whole card opens it, and its stops pick themselves on the map -->
<script lang="ts">
  import { alsoIn, stopLabel, stopTitle, type GameMap, type Item } from '../lib/catalogue.ts';
  import { isFound } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';
  import FoundPill from './FoundPill.svelte';
  import ItemSource from './ItemSource.svelte';
  import TypeIcon from './TypeIcon.svelte';
  let { item, map }: { item: Item; map: GameMap } = $props();

  const found = $derived(isFound(tracker.save, item));
  const shown = $derived(item.stops.length > 3 ? item.stops.slice(0, 2) : item.stops), more = $derived(item.stops.length - shown.length);
  const others = $derived(alsoIn(item));

  function showOnMap(stop: number) {
    tracker.pickStop(stop);
    const world = document.getElementById('world')!, { top } = world.getBoundingClientRect();
    if (top < 0 || top >= innerHeight / 2) world.scrollIntoView({ block: 'start' });
  }
</script>

<div class={['item', tracker.save && (found ? 'is-found' : 'is-missing')]}>
  <TypeIcon type={item.type} />
  <button class="open" type="button" onclick={() => (tracker.item = item)}>{item.name}</button>
  <span class="go">{#if !item.starter}<ItemSource {item} />{/if}</span>
  <span class="meta">
    <FoundPill {found} />
    {#if item.type === 'tape'}<span>{item.kind}</span>{/if}
    {#if item.starter}<span>Starter outfit</span>{/if}
    {#each shown as stop (stop)}
      <button class={['cpchip', { on: tracker.stop === stop }]} type="button" title="Show {stopTitle(stop)}" onclick={() => showOnMap(stop)}>
        {stopLabel(stop, map)}
      </button>
    {/each}
    {#if more}<button class="cpchip" type="button" title="See every spot" onclick={() => (tracker.item = item)}>+{more} more</button>{/if}
    {#if item.type !== 'tape' && item.spots.length > 1}<span class="maybe">may spawn at any listed spot</span>{/if}
    {#if others.length}<span>also in {others.join(', ')}</span>{/if}
  </span>
</div>
