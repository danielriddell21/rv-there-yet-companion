<!-- How sure an item's place is: a tick for confirmed, a map pin for one known only from the game files -->
<script lang="ts">
  let { confirmed, text, tip, big }: { confirmed: boolean; text?: string; tip?: string; big?: boolean } = $props();
</script>

<span class={['srcb', confirmed ? 'conf' : 'file', { big }]} title={tip} role={text ? undefined : 'img'} aria-label={text ? undefined : tip}>
  {#if confirmed}
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" /></svg>
  {:else}
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>
  {/if}
  {text}
</span>
