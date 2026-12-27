<!-- One collectible up close: its model, where it is, and where to look it up. The browser's own dialog keeps the focus inside, closes on Escape and gives the focus back -->
<script lang="ts">
  import { mapOf, type Item } from '../lib/catalogue.ts';
  import { isFound } from '../lib/save.ts';
  import { tracker } from '../lib/tracker.svelte.ts';
  import FoundPill from './FoundPill.svelte';
  import ItemSource from './ItemSource.svelte';
  import SpotMap from './SpotMap.svelte';
  import Viewer from './Viewer.svelte';
  let { item }: { item: Item } = $props();

  let dialog: HTMLDialogElement;
  const map = $derived(mapOf(item.map));
  const links = $derived.by(() => {
    const steam = (page: string) => `https://steamcommunity.com/app/3949040/${page}/?searchText=${encodeURIComponent(item.name)}`;
    const search = encodeURIComponent(`RV There Yet ${item.name}${item.type === 'tape' ? ' cassette tape' : ''} ${map.name} location`);
    return [
      ['YouTube', `https://www.youtube.com/results?search_query=${search}`],
      ['Steam guides', steam('guides')],
      ['Steam screenshots', steam('screenshots')],
      ['Steam discussions', steam('discussions')],
      ['Google', `https://www.google.com/search?q=${search}`],
    ];
  });

  function open(node: HTMLDialogElement) {
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Escape is the key for a click outside) -->
<dialog
  class="scrim" aria-labelledby="item-name" bind:this={dialog} {@attach open}
  onclose={() => (tracker.item = null)} onclick={e => e.target === dialog && dialog.close()}
>
  <div class="modal">
    <div class="hd">
      <div class="hd-text">
        <span class="label">{map.name} · {item.kind}</span>
        <h2 id="item-name">{item.name}</h2>
        <span><FoundPill found={isFound(tracker.save, item)} yes="you have this" />{#if !item.starter}<ItemSource {item} big />{/if}</span>
      </div>
      <button class="x" type="button" aria-label="Close" onclick={() => dialog.close()}>✕</button>
    </div>
    <div class="bd">
      <Viewer {item} />
      <SpotMap {item} {map} />
    </div>
    <div class="ft">
      <span class="label">Look it up</span>
      {#each links as [name, href] (name)}<a {href} target="_blank" rel="noopener">{name} ↗</a>{/each}
    </div>
  </div>
</dialog>
