<!-- The drawing for a hat, glasses or a tape -->
<script lang="ts">
  import type { ItemType } from '../lib/catalogue.ts';
  let { type }: { type: ItemType } = $props();
</script>

<div class="ico" aria-hidden="true">
  <svg viewBox="0 0 24 24">
    {#if type === 'hat'}
      <path d="M3 17c3 1.6 15 1.6 18 0" /><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5" />
    {:else if type === 'glasses'}
      <circle cx="7" cy="14" r="3.5" /><circle cx="17" cy="14" r="3.5" /><path d="M10.5 14h3M3.5 13 5 8M20.5 13 19 8" />
    {:else}
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" /><circle cx="8.5" cy="11" r="1.8" /><circle cx="15.5" cy="11" r="1.8" />
      <path d="M6 18.5l1.5-3h9l1.5 3" />
    {/if}
  </svg>
</div>
