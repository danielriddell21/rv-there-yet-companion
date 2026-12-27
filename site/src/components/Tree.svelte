<!-- One piece of scenery, standing on x, y -->
<script lang="ts">
  import type { Scenery } from '../lib/catalogue.ts';
  let { kind, x, y, size: s }: { kind: Scenery; x: number; y: number; size: number } = $props();
</script>

{#if kind === 'pine'}
  <path d="M{x} {y - 16 * s} l{9 * s} {16 * s} h{-18 * s}z" fill="var(--deco)" />
  <path d="M{x} {y - 16 * s} l{4 * s} {7 * s} h{-8 * s}z" fill="var(--deco2)" />
{:else if kind === 'palm'}
  <path d="M{x} {y} q{2 * s} {-9 * s} {-s} {-16 * s}" stroke="var(--deco2)" stroke-width={2.5 * s} fill="none" />
  <ellipse cx={x - 5 * s} cy={y - 16 * s} rx={6 * s} ry={2.6 * s} fill="var(--deco)" />
  <ellipse cx={x + 4 * s} cy={y - 17 * s} rx={6 * s} ry={2.6 * s} fill="var(--deco)" />
{:else if kind === 'flag'}
  <path d="M{x} {y} v{-18 * s}" stroke="var(--ink)" stroke-width="1.5" />
  <path d="M{x} {y - 18 * s} l{10 * s} {4 * s} l{-10 * s} {4 * s}z" fill="var(--rust)" />
{:else}
  <path d="M{x - 12 * s} {y} l{5 * s} {-12 * s} h{14 * s} l{5 * s} {12 * s}z" fill="var(--deco2)" opacity=".8" />
  <path
    d="M{x + 18 * s} {y} v{-11 * s} m0 {5 * s} h{-4 * s} v{-4 * s} m{4 * s} {4 * s}"
    stroke="var(--deco)" stroke-width={2.4 * s} fill="none" stroke-linecap="round"
  />
{/if}
