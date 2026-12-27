<!-- The item's 3D model, or its drawing when there is no model or no WebGL -->
<script lang="ts">
  import type { Item } from '../lib/catalogue.ts';
  import TypeIcon from './TypeIcon.svelte';
  let { item }: { item: Item } = $props();
  let failed = $state(false);

  function model(box: HTMLElement) {
    let gone = false, stop = () => {};
    import('../lib/viewer.ts').then(v => v.show(item, box)).then(off => {
      stop = off;
      if (gone) stop(); // closed while the model was on its way
    }, () => {
      failed = true;
    });
    return () => {
      gone = true;
      stop();
    };
  }
</script>

<div class="viewer" {@attach model}>
  {#if failed}
    <div class="fallback"><TypeIcon type={item.type} /></div>
  {:else}
    <span class="hint">Drag to spin</span>
  {/if}
</div>
