<!-- The progress stripe across all maps, and the road signs. Both pick a map -->
<script lang="ts">
  import { MAPS } from '../lib/catalogue.ts';
  import { countFound } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';

  const maps = $derived(MAPS.map(map => {
    const total = map.items.length, got = countFound(tracker.save, map.items), loaded = !!tracker.save;
    return {
      map, total,
      count: loaded ? `${got} of ${total} found` : '',
      sign: loaded ? `${got} / ${total} found` : `${total} collectibles`,
      width: loaded ? Math.round((got / total) * 100) : 100,
    };
  }));
</script>

<nav class="stripe" aria-label="Progress across all maps">
  {#each maps as { map, total, count, width } (map.id)}
    <button
      class="leg" type="button" style:flex="{Math.max(total, 4)} 1 0" aria-current={tracker.mapId === map.id}
      aria-label="{map.name}: {count || `${total} collectibles`}" title={count ? `${map.name} · ${count}` : map.name} onclick={() => tracker.pickMap(map.id)}
    >
      <span class="track"><i style:width="{width}%" style:background={map.colour}></i></span>
      <span class="lab">{map.short}</span>
    </button>
  {/each}
</nav>

<div class="maps" role="tablist" aria-label="Maps">
  {#each maps as { map, sign } (map.id)}
    <button class="sign" role="tab" type="button" aria-selected={tracker.mapId === map.id} onclick={() => tracker.pickMap(map.id)}>
      <span class="n">{map.name}</span><span class="pct">{sign}</span>
    </button>
  {/each}
</div>
