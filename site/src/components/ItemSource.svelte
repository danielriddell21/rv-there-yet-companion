<!-- The source badge for one item, with its words where there is room (`big`) -->
<script lang="ts">
  import type { Item, Rating } from '../lib/catalogue.ts';
  import SourceBadge from './SourceBadge.svelte';
  let { item, big }: { item: Item; big?: boolean } = $props();
  const WORDS: Record<Rating, string> = { Confirmed: 'Confirmed in game', High: 'Confirmed', Medium: 'Confirmed', Low: 'From game files only' };
</script>

<SourceBadge confirmed={item.rating !== 'Low'} tip={WORDS[item.rating]} text={big ? WORDS[item.rating] : undefined} {big} />
