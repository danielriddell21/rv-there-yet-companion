<!-- The title, and the box a save is dropped on or picked with -->
<script lang="ts">
  import { MAPS } from '../lib/catalogue.ts';
  import { tracker } from '../lib/tracker.svelte.ts';

  const ids = [...new Set(MAPS.flatMap(m => m.items.map(i => i.id)))];
  let over = $state(false);
  const status = $derived.by(() => {
    const { save, reading, error } = tracker;
    if (reading) return { look: '', text: `Reading ${reading}…` };
    if (error) return { look: 'err', text: error };
    if (!save) return { look: '', text: 'No save loaded yet.' };
    return { look: 'ok', text: `${save.file || 'Save'} loaded: ${ids.filter(id => save.tokens.has(id)).length} of ${ids.length} collectibles found.` };
  });

  function drag(e: DragEvent, on: boolean) {
    e.preventDefault();
    over = on;
  }
  function drop(e: DragEvent) {
    drag(e, false);
    const file = e.dataTransfer?.files[0];
    if (file) tracker.load(file);
  }
  function pick(e: Event & { currentTarget: HTMLInputElement }) {
    const input = e.currentTarget, file = input.files?.[0];
    if (file) tracker.load(file);
    input.value = ''; // so the same file can be picked again
  }
</script>

<div class="top">
  <div class="brand">
    <h1>RV There Yet<span class="q">?</span> Collectibles</h1>
    <p>Every hat, pair of glasses and cassette tape, placed at the checkpoint or on the stretch of road where you'll find it. Load your save to see which stops still have something for you.</p>
  </div>
  <label class={['drop', { over }]} ondragenter={e => drag(e, true)} ondragover={e => drag(e, true)} ondragleave={e => drag(e, false)} ondrop={drop}>
    <div class="tape" aria-hidden="true"></div>
    <div class="drop-text">
      <span><b>Load your save</b>: drop <code>PlayerProgression--1.sav</code> here or click to choose it</span>
      <span class="hint">Find it at <code>%LOCALAPPDATA%\Ride\Saved\SaveGames\&lt;Steam ID&gt;\</code>. Read in your browser, never uploaded.</span>
      <span class={['status', status.look]} aria-live="polite">{status.text}</span>
    </div>
    <input type="file" accept=".sav,.json" hidden onchange={pick}>
  </label>
</div>
