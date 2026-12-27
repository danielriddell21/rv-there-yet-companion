<!-- Which stop is picked, its download, and the filters for the items below -->
<script lang="ts">
  import { saveDownload, stopTitle } from '../lib/catalogue.ts';
  import { REPO } from '../lib/links.ts';
  import { countFound } from '../lib/save.ts';
  import { tracker, type ShowFilter, type TypeFilter } from '../lib/tracker.svelte.ts';

  const TYPES: [TypeFilter, string][] = [['all', 'Everything'], ['hat', 'Hats'], ['glasses', 'Glasses'], ['tape', 'Tapes']];
  const SHOWS: [ShowFilter, string][] = [['all', 'All'], ['missing', 'Missing'], ['found', 'Found']];

  const { map, stop, save } = $derived(tracker);
  const here = $derived(map.items.filter(i => stop === null || i.stops.includes(stop)));
  const download = $derived(saveDownload(map, stop));
</script>

<div class="bar2">
  <div class="crumb">
    <button class="chip" type="button" aria-pressed={stop === null} onclick={() => tracker.pickStop(null)}>All checkpoints</button>
    <div class="stepper">
      <button type="button" aria-label="Previous checkpoint" onclick={() => tracker.step(-1)}>‹</button>
      <button type="button" aria-label="Next checkpoint" onclick={() => tracker.step(1)}>›</button>
    </div>
    <h2>{stop === null ? map.name : stopTitle(stop)}</h2>
    <span class="count">{save ? `${countFound(save, here)} of ${here.length} found` : `${here.length} collectibles`}</span>
  </div>
  {#if download}
    <a
      class="dl" href={download.href} download
      title="Start here with the RV stocked. Close the game, then copy the .sav files into your save folder. May unlock checkpoint achievements."
    >⬇ Download {download.label}</a>
  {:else}
    <a
      class="dl" href="{REPO}/tree/trunk/mods/GolfBallReset"
      title="Puts a lost ball back where you hit it, and saves your scores. Needs UE4SS."
    >⛳ Get the Golf Heaven Helper mod</a>
  {/if}
  <div class="filters">
    <div class="chips" role="group" aria-label="Item type">
      {#each TYPES as [type, label] (type)}
        <button class="chip" type="button" aria-pressed={tracker.type === type} onclick={() => tracker.pickType(type)}>{label}</button>
      {/each}
    </div>
    <div class="chips" role="group" aria-label="Status">
      {#each SHOWS as [show, label] (show)}
        <button class="chip" type="button" aria-pressed={tracker.show === show} onclick={() => tracker.pickShow(show)}>{label}</button>
      {/each}
    </div>
  </div>
</div>
