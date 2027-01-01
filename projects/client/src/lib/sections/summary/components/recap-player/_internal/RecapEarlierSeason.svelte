<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";
  import RecapChapters from "../../_internal/RecapChapters.svelte";
  import { splitRecapSummary } from "../../_internal/splitRecapSummary.ts";
  import type { RecapEarlierSeasonProps } from "./RecapEarlierSeasonProps.ts";
  import RecapMoments from "./RecapMoments.svelte";
  import RecapStandings from "./RecapStandings.svelte";

  const { recap, scenes, onPlay }: RecapEarlierSeasonProps = $props();
</script>

<div class="trakt-recap-earlier-season">
  <p class="season-lead" dir="auto">
    <InlineMarkdown text={splitRecapSummary(recap.summary).lead} />
  </p>

  {#if scenes.moments.length > 0}
    <RecapMoments moments={scenes.moments} isEarlier {onPlay} />
  {/if}

  <RecapStandings standings={scenes.standings} isEarlier />

  {#if recap.chapters.length > 0}
    <section class="season-in-depth">
      <h4>{m.header_recap_in_depth()}</h4>
      <RecapChapters chapters={recap.chapters} />
    </section>
  {/if}
</div>

<style lang="scss">
  .trakt-recap-earlier-season {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);

    :global(h4) {
      color: var(--color-text-secondary);
      font-size: var(--font-size-text);
    }

    .season-lead {
      line-height: 1.5;
      text-wrap: pretty;
    }

    .season-in-depth {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
    }
  }
</style>
