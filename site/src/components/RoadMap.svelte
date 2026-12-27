<!-- The map: a road through every checkpoint. A stop or a stretch of road filters the items below -->
<script lang="ts">
  import { stopTitle } from '../lib/catalogue.ts';
  import { HEIGHT, layout, roadPieces, scenery, WIDTH, wholeRoad, type Point } from '../lib/route.ts';
  import { reached, STATE_COLOUR, stopState } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';
  import SourceBadge from './SourceBadge.svelte';
  import Tree from './Tree.svelte';

  const RING = 24, AROUND = 2 * Math.PI * RING;

  /** A point every 25 along a path */
  function along(d: string): Point[] {
    if (!d) return [];
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    return Array.from({ length: Math.floor(path.getTotalLength() / 25) + 1 }, (_, i) => path.getPointAtLength(i * 25));
  }

  const map = $derived(tracker.map), save = $derived(tracker.save);
  const places = $derived(layout(map)), pieces = $derived(roadPieces(places)), road = $derived(wholeRoad(pieces));
  const land = $derived(scenery(map, places, along(road)));
  const count = (s: { got: number; total: number }) => (save ? `${s.got} of ${s.total} found` : `${s.total} collectibles`);
  const roads = $derived(pieces
    .map((d, i) => ({ d, stop: 2 * places[i].n + 1 }))
    .map(r => ({ ...r, ...stopState(save, map, r.stop), title: stopTitle(r.stop) }))
    .filter(r => r.total));
  const stops = $derived(places.map(p => ({ ...p, stop: 2 * p.n, ...stopState(save, map, 2 * p.n), title: stopTitle(2 * p.n) })));
  /** The RV is parked at the furthest checkpoint reached */
  const rv = $derived.by(() => {
    const far = reached(save, map);
    if (far === null || places.length < 2) return null;
    const at = places.find(p => p.n === Math.min(far, places[places.length - 1].n)) ?? places[0];
    return { x: at.x + 22, y: at.y - 46 };
  });

  const press = (stop: number) => (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    tracker.toggleStop(stop);
  };
</script>

<div>
  <div class="world" id="world" data-map={map.id}>
    <svg viewBox="0 0 {WIDTH} {HEIGHT}" role="group" aria-label="Checkpoint map">
      <rect width={WIDTH} height={HEIGHT} fill="var(--land)" />
      {#each land.hills as hill}<ellipse {...hill} fill="var(--land2)" />{/each}
      {#each land.ponds as pond}<ellipse {...pond} fill="var(--water)" opacity=".9" />{/each}
      {#each land.trees as tree}<Tree kind={map.scenery} {...tree} />{/each}
      {#if road}
        <path d={road} fill="none" stroke="var(--road)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" />
        <path d={road} fill="none" stroke="var(--roadline)" stroke-width="2.5" stroke-dasharray="10 12" stroke-linecap="round" />
      {/if}

      {#each roads as r (`${map.id} ${r.stop}`)}
        {const on = $derived(tracker.stop === r.stop)}
        <g
          class={['seg', { on }]} tabindex="0" role="button" aria-pressed={on} aria-label="{r.title}: {count(r)}"
          onclick={() => tracker.toggleStop(r.stop)} onkeydown={press(r.stop)}
        >
          <title>{r.title} · {count(r)}</title>
          <path d={r.d} class="hit" fill="none" stroke="transparent" stroke-width="30" stroke-linecap="butt" />
          <path d={r.d} class="hl" fill="none" stroke={STATE_COLOUR[r.state]} stroke-width={on ? 8 : 0} stroke-linecap="round" />
        </g>
      {/each}

      {#each stops as s (`${map.id} ${s.stop}`)}
        {const on = $derived(tracker.stop === s.stop)}
        {const label = $derived(save ? `${s.got}/${s.total}` : String(s.total))}
        {const width = $derived(label.length * 7.5 + 12)}
        <g
          class="node" tabindex="0" role="button" aria-pressed={on} aria-label="{s.title}: {count(s)}"
          onclick={() => tracker.toggleStop(s.stop)} onkeydown={press(s.stop)}
        >
          <title>{s.title} · {count(s)}</title>
          {#if on}<circle cx={s.x} cy={s.y} r="33" fill="none" stroke="var(--ink)" stroke-width="3" stroke-dasharray="5 4" />{/if}
          <circle cx={s.x} cy={s.y} r={RING} fill="var(--panel)" stroke="var(--line)" stroke-width="4" />
          {#if save && s.total}
            <circle
              cx={s.x} cy={s.y} r={RING} fill="none" stroke="var(--go)" stroke-width="4"
              stroke-dasharray="{(AROUND * s.got) / s.total} {AROUND}" transform="rotate(-90 {s.x} {s.y})"
            />
          {/if}
          <g class="badge">
            <circle cx={s.x} cy={s.y} r="18" fill={STATE_COLOUR[s.state]} stroke="var(--panel)" stroke-width="2" />
            <text
              x={s.x} y={s.y + (s.n === 0 ? 4 : 5)} text-anchor="middle" fill={s.state === 'missing' ? '#1d2827' : '#ffffff'}
              font-family="Bungee, Arial Black, sans-serif" font-size={s.n === 0 ? 10 : 15}
            >{s.n || (stops.length === 1 ? '⛳' : 'GO')}</text>
          </g>
          {#if s.total}
            <rect x={s.x - width / 2} y={s.y + 28} {width} height="17" rx="8.5" fill="var(--panel)" stroke="var(--line)" />
            <text x={s.x} y={s.y + 40.5} text-anchor="middle" font-family="Space Mono, monospace" font-size="11" fill="var(--ink)">{label}</text>
          {/if}
        </g>
      {/each}

      {#if rv}
        {const { x, y } = $derived(rv)}
        <g class="rv" aria-hidden="true">
          <rect {x} {y} width="40" height="20" rx="4" fill="var(--rust)" stroke="var(--ink)" stroke-width="1.5" />
          <rect x={x + 30} y={y + 4} width="10" height="16" rx="2" fill="var(--rust)" stroke="var(--ink)" stroke-width="1.5" />
          <rect x={x + 4} y={y + 4} width="9" height="7" rx="1" fill="#f3e9cf" />
          <rect x={x + 16} y={y + 4} width="9" height="7" rx="1" fill="#f3e9cf" />
          <rect x={x + 32} y={y + 6} width="6" height="6" rx="1" fill="#f3e9cf" />
          <rect {x} y={y + 12} width="30" height="2.5" fill="var(--mustard)" />
          <circle cx={x + 9} cy={y + 21} r="4" fill="var(--ink)" />
          <circle cx={x + 32} cy={y + 21} r="4" fill="var(--ink)" />
        </g>
      {/if}
    </svg>
  </div>
  <div class="legend">
    <span class="lg">
      <span><i style:background="var(--go)"></i>All found</span>
      <span><i style:background="var(--amber)"></i>Something missing</span>
      <span><i style:background="var(--grey)"></i>Not reached yet</span>
      <span>Click a stop or stretch of road to filter</span>
    </span>
    <span class="lg"><SourceBadge confirmed text="Confirmed" /><SourceBadge confirmed={false} text="From game files only" /></span>
  </div>
</div>
