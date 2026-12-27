<!-- Where an item is: every spot it can be at, or the one picked below the map -->
<script lang="ts">
  import { NOTES, stopLabel, type GameMap, type Item } from '../lib/catalogue.ts';
  import { SPOT_HEIGHT as HEIGHT, SPOT_PAD as PAD, spotMap, SPOT_WIDTH as WIDTH } from '../lib/route.ts';
  import { STATE_COLOUR, stopState } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';
  let { item, map }: { item: Item; map: GameMap } = $props();

  let only = $state<number | null>(null);
  const drawn = $derived(item.spots.length ? spotMap(map, item, only) : null);
  const many = $derived(item.spots.length > 1);
  const note = $derived.by(() => {
    if (NOTES[item.id]) return NOTES[item.id];
    if (item.starter) return 'Part of the starter outfit. Every player has it from the beginning.';
    return item.map === 'golf' ? 'On the podium at the end of the round.' : 'No placement found in the map files.';
  });
</script>

<div class="where">
  <span class="label">Where it is</span>
  <div class="locmap">
    {#if drawn}
      <svg viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-label="Map of {item.spots.length} spot{many ? 's' : ''} for {item.name}">
        <rect width={WIDTH} height={HEIGHT} fill="var(--land)" />
        <path d={drawn.road} fill="none" stroke="var(--road)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
        <path d={drawn.road} fill="none" stroke="var(--roadline)" stroke-width="1.5" stroke-dasharray="7 8" />
        {#each drawn.checkpoints as c (c.n)}
          {const { state } = $derived(stopState(tracker.save, map, 2 * c.n))}
          <circle cx={c.x} cy={c.y} r="12" fill={STATE_COLOUR[state]} stroke="var(--panel)" stroke-width="2.5" />
          <text
            x={c.x} y={c.y + 4} text-anchor="middle" font-family="Bungee, Arial Black, sans-serif" font-size={c.n === 0 ? 7.5 : 10}
            fill={state === 'missing' ? '#1d2827' : '#fff'}
          >{c.n || 'GO'}</text>
        {/each}
        <path d="M{WIDTH - PAD - drawn.bar.length} {HEIGHT - 18} h{drawn.bar.length}" stroke="var(--ink)" stroke-width="2.5" />
        <text x={WIDTH - PAD} y={HEIGHT - 24} text-anchor="end" font-family="Space Mono, monospace" font-size="11" fill="var(--ink)">{drawn.bar.label}</text>
        {#each drawn.pins as { x, y }}
          <path d="M{x} {y} c-3 -9 -11 -12 -11 -20 a11 11 0 1 1 22 0 c0 8 -8 11 -11 20z" fill="var(--rust)" stroke="var(--panel)" stroke-width="2" />
          <circle cx={x} cy={y - 20} r="4" fill="var(--panel)" />
        {/each}
      </svg>
    {:else}
      <div class="note">{note}</div>
    {/if}
  </div>
  <div class="spots">
    {#if drawn}
      <button class="spot" type="button" aria-pressed={only === null} onclick={() => (only = null)}>{many ? `All ${item.spots.length} spots` : '1 spot'}</button>
      {#each item.spots as spot, i}
        <button class="spot" type="button" aria-pressed={only === i} onclick={() => (only = i)}>{stopLabel(spot.stop, map)}</button>
      {/each}
    {/if}
  </div>
</div>
