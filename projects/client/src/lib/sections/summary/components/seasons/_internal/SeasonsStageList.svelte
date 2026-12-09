<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { Season } from "$lib/requests/models/Season.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { useShowWatchedEpisodes } from "$lib/sections/lists/season/_internal/useShowWatchedEpisodes.ts";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";

  type SeasonsStageListProps = {
    show: ShowEntry;
    seasons: ReadonlyArray<Season>;
    currentSeason: number;
    urlBuilder: (seasonNumber: number) => string;
  };

  const { show, seasons, currentSeason, urlBuilder }: SeasonsStageListProps =
    $props();

  const { watchedBySeason } = $derived(
    useShowWatchedEpisodes({ showId: show.id }),
  );

  const ordered = $derived([
    ...seasons.filter(({ number }) => number > 0),
    ...seasons.filter(({ number }) => number === 0),
  ]);

  const watchedTotal = $derived(
    [...($watchedBySeason?.entries() ?? [])]
      .filter(([number]) => number > 0)
      .reduce((total, [, watched]) => total + watched.size, 0),
  );
  const showTotal = $derived(show.episode.count);

  const toRow = (season: Season) => {
    const watched = $watchedBySeason?.get(season.number)?.size ?? 0;
    const total = season.episodes.aired;

    return {
      season,
      watched,
      total,
      fraction: total === 0 ? 0 : Math.min(1, watched / total),
      isComplete: total > 0 && watched >= total,
    };
  };
</script>

<nav class="trakt-seasons-stage-list" aria-label={m.list_title_seasons()}>
  {#if showTotal > 0}
    <p class="stage-list-total">
      {m.text_season_progress_watched_count({
        watched: watchedTotal,
        total: showTotal,
      })}
      <span class="stage-list-total-percent">
        {toPercentage(Math.min(1, watchedTotal / showTotal), getLocale())}
      </span>
    </p>
  {/if}

  <ul class="stage-list-rows">
    {#each ordered.map(toRow) as row (row.season.id)}
      {@const isCurrent = row.season.number === currentSeason}
      <li>
        <Link
          href={urlBuilder(row.season.number)}
          color="inherit"
          underline="none"
          noscroll
          replacestate
        >
          <span class="stage-list-row" class:is-current={isCurrent}>
            <span class="stage-list-poster" aria-hidden="true">
              {#if row.season.poster}
                <CrossOriginImage
                  src={row.season.poster.url.thumb}
                  alt=""
                  loading="eager"
                />
              {/if}
            </span>
            <span class="stage-list-text">
              <span class="stage-list-name">
                {seasonLabel(row.season.number)}
                {#if row.isComplete}
                  <span class="stage-list-check"><CheckIcon /></span>
                {/if}
              </span>
              <span class="stage-list-count">
                {m.text_season_progress_watched_count({
                  watched: row.watched,
                  total: row.total,
                })}
              </span>
              <span class="stage-list-bar">
                <DistributionBar
                  fraction={row.fraction}
                  fillStyle="flat"
                  color="var(--color-text-primary)"
                  label={seasonLabel(row.season.number)}
                />
              </span>
            </span>
          </span>
        </Link>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .trakt-seasons-stage-list {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-inline-size: 0;
  }

  .stage-list-total {
    margin: 0;
    font-size: var(--font-size-text-small);
    font-weight: 600;
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .stage-list-total-percent::before {
    content: "· ";
  }

  .stage-list-rows {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);

    margin: 0;
    padding: 0;
    list-style: none;
  }

  .stage-list-row {
    display: flex;
    align-items: center;
    gap: var(--ni-12);

    padding: var(--ni-8);
    border-radius: var(--border-radius-m);
    color: var(--color-text-primary);

    transition: background-color var(--transition-increment) ease;

    &.is-current {
      background: color-mix(in srgb, var(--color-foreground) 8%, transparent);
    }

    &:hover:not(.is-current) {
      background: color-mix(in srgb, var(--color-foreground) 5%, transparent);
    }
  }

  .stage-list-poster {
    flex: none;

    inline-size: var(--ni-40);
    aspect-ratio: 2 / 3;
    overflow: hidden;

    border-radius: var(--border-radius-xs);
    background: color-mix(in srgb, var(--color-foreground) 10%, transparent);

    :global(img) {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  .stage-list-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
    flex: 1;
    min-inline-size: 0;
  }

  .stage-list-name {
    display: flex;
    align-items: center;
    gap: var(--ni-6);

    font-size: var(--font-size-text);
    font-weight: 700;
  }

  .stage-list-check {
    display: inline-flex;
    color: var(--color-text-secondary);

    :global(svg) {
      inline-size: var(--ni-14);
      block-size: var(--ni-14);
    }
  }

  .stage-list-count {
    font-size: var(--font-size-text-small);
    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .stage-list-bar {
    --distribution-bar-thickness: var(--ni-3);
    --distribution-bar-track: color-mix(
      in srgb,
      var(--color-foreground) 14%,
      transparent
    );
    --viz-bar-radius: var(--border-radius-pill);

    display: block;
    margin-block-start: var(--ni-4);
  }
</style>
