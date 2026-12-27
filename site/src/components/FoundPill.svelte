<!-- Found, missing, or not checked while no save is loaded -->
<script lang="ts">
  import { tracker } from '../lib/tracker.svelte.ts';
  let { found, yes = 'found' }: { found: boolean; yes?: string } = $props();
</script>

{#if !tracker.save}
  <span class="pill unknown">not checked</span>
{:else}
  <span class={['pill', found ? 'found' : 'missing']}>{found ? yes : 'missing'}</span>
{/if}
