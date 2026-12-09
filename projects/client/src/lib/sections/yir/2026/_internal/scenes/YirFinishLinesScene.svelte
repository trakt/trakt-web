<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import type { YirFastestFinishRun } from "../extended/YirFastestFinishRun";
  import type { YirUnfinishedShow } from "../extended/YirUnfinishedShow";
  import YirFastestFinishPanel from "./YirFastestFinishPanel.svelte";
  import YirScene from "./YirScene.svelte";
  import YirUnfinishedPanel from "./YirUnfinishedPanel.svelte";

  const {
    id,
    index,
    runs,
    shows,
  }: {
    id: string;
    index: number;
    runs: ReadonlyArray<YirFastestFinishRun>;
    shows: ReadonlyArray<YirUnfinishedShow>;
  } = $props();

  const hasRuns = $derived(runs.length > 0);
  const hasShows = $derived(shows.length > 0);
  const hasBoth = $derived(hasRuns && hasShows);

  const title = $derived.by(() => {
    if (hasBoth) return m.yir_2026_scene_finish_title();
    if (hasRuns) return m.yir_2026_report_fastest_title();
    return m.yir_2026_report_unfinished_title();
  });
</script>

{#if hasRuns || hasShows}
  <YirScene {id} {index} kicker={m.yir_2026_scene_finish_kicker()} {title}>
    <div class="yir-finish-lines" data-paired={hasBoth}>
      {#if hasRuns}
        <YirFastestFinishPanel {runs} solo={!hasBoth} />
      {/if}
      {#if hasShows}
        <div class="yir-finish-lines-half">
          <YirUnfinishedPanel {shows} solo={!hasBoth} />
        </div>
      {/if}
    </div>
  </YirScene>
{/if}

<style lang="scss">
  .yir-finish-lines {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ni-48);
    align-items: start;

    @container (min-width: 768px) {
      &[data-paired="true"] {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 0;
      }
    }
  }

  .yir-finish-lines-half {
    min-width: 0;
  }

  .yir-finish-lines[data-paired="true"] .yir-finish-lines-half {
    padding-block-start: var(--ni-48);
    border-block-start: var(--ni-1) solid var(--color-yir-separator);

    @container (min-width: 768px) {
      padding-block-start: 0;
      border-block-start: none;
      padding-inline-start: var(--ni-48);
      border-inline-start: var(--ni-1) solid var(--color-yir-separator);
    }
  }

  .yir-finish-lines[data-paired="true"] > :global(.yir-fastest) {
    @container (min-width: 768px) {
      padding-inline-end: var(--ni-48);
    }
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px) {
    .yir-finish-lines {
      gap: clamp(var(--ni-24), 4svh, var(--ni-48));
    }
  }
</style>
