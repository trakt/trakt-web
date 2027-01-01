<script lang="ts">
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { RecapStill } from "$lib/requests/models/RecapStill.ts";
  import MarkdownText from "$lib/sections/components/markdown/MarkdownText.svelte";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { Accordion } from "bits-ui";
  import RecapAccordionItem from "../../_internal/RecapAccordionItem.svelte";
  import RecapEarlierSeason from "./RecapEarlierSeason.svelte";
  import type { RecapEarlierSeasonsProps } from "./RecapEarlierSeasonsProps.ts";
  import RecapStillThumb from "./RecapStillThumb.svelte";

  const { show, seasons, segments, recaps, onPlay }: RecapEarlierSeasonsProps =
    $props();

  const { track: trackChapter } = useTrack(AnalyticsEvent.RecapChapter);

  const cover = $derived<RecapStill>({
    url: show.cover.url.medium,
    x: 50,
    y: 30,
  });
  const entries = $derived(
    segments.map(({ season, text }) => {
      const recap = recaps?.find((candidate) => candidate.season === season);
      const finale = recap?.scenes?.moments.findLast(({ still }) => still);

      return {
        key: `earlier-season-${season}`,
        season,
        text,
        recap,
        thumb: recaps && (finale?.still ?? cover),
        episodeCount: seasons.find(({ number }) => number === season)?.episodes
          .count,
      };
    }),
  );

  let openKeys = $state<string[]>([]);

  function onValueChange(keys: string[]) {
    if (keys.length > openKeys.length) trackChapter();
    openKeys = keys;
  }
</script>

<section class="trakt-recap-earlier-seasons">
  <h3>{m.header_recap_earlier_seasons()}</h3>

  <Accordion.Root
    type="multiple"
    value={openKeys}
    {onValueChange}
  >
    {#each entries as { key, season, text, recap, thumb, episodeCount } (key)}
      <div class="earlier-season">
      <RecapAccordionItem value={key} isOpen={openKeys.includes(key)}>
        {#snippet trigger()}
          {#if thumb}
            <RecapStillThumb still={thumb} />
          {:else}
            <span class="earlier-thumb-loading" aria-hidden="true"></span>
          {/if}
          <span class="earlier-copy">
            <span class="bold">{seasonLabel(season)}</span>
            {#if episodeCount}
              <span class="small secondary">
                {TagIntlProvider.toEpisodeCount(episodeCount)}
              </span>
            {/if}
          </span>
        {/snippet}

        <div class="earlier-body">
          {#if recap?.scenes}
            <RecapEarlierSeason {recap} scenes={recap.scenes} {onPlay} />
          {:else}
            <div class="secondary">
              <MarkdownText {text} spacing="relaxed" />
            </div>
          {/if}
        </div>
      </RecapAccordionItem>
      </div>
    {/each}
  </Accordion.Root>
</section>

<style lang="scss">
  .trakt-recap-earlier-seasons {
    --earlier-thumb-width: min(var(--ni-112), 30vw);

    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    .earlier-season {
      --recap-accordion-trigger-height: calc(
        var(--earlier-thumb-width) * 9 / 16 + var(--ni-16)
      );
      --recap-accordion-trigger-radius: var(--border-radius-m);
      --recap-accordion-focus-offset: var(--ni-2);
    }

    .earlier-season + .earlier-season {
      border-top: var(--border-thickness-xxs) solid
        color-mix(in srgb, var(--color-text-primary) 8%, transparent);
    }

    .earlier-thumb-loading {
      flex-shrink: 0;
      width: var(--earlier-thumb-width);
      aspect-ratio: 16 / 9;
      border-radius: var(--border-radius-m);
      background: var(--color-card-background);
    }

    .earlier-copy {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ni-2);
      min-width: 0;
    }

    .earlier-body {
      padding-block: var(--gap-xs) var(--gap-l);
    }
  }
</style>
