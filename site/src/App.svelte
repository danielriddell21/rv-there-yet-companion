<!-- The page, top to bottom -->
<script lang="ts">
  import FilterBar from './components/FilterBar.svelte';
  import Gauges from './components/Gauges.svelte';
  import Header from './components/Header.svelte';
  import ItemPopup from './components/ItemPopup.svelte';
  import Items from './components/Items.svelte';
  import MapPicker from './components/MapPicker.svelte';
  import RoadMap from './components/RoadMap.svelte';
  import { REPO } from './lib/links.ts';
  import { tracker } from './lib/tracker.svelte.ts';
</script>

<div class="wrap">
  <Header />
  <MapPicker />
  <section class="stage">
    <RoadMap />
    <Gauges />
  </section>
  <FilterBar />
  <Items />
  <footer class="foot">
    <a href="{REPO}/tree/trunk/mods/GolfBallReset">Golf Heaven Helper mod: reset a lost golf ball, save your scores</a>
    <a href={REPO}>Source on GitHub</a>
    <span>Unofficial and fan-made.</span>
  </footer>
</div>

{#if tracker.item}
  <ItemPopup item={tracker.item} />
{/if}
