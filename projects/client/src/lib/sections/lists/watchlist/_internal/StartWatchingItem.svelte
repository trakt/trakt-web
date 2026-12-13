<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import AirDateTag from "$lib/components/media/tags/AirDateTag.svelte";
  import CertificationTag from "$lib/components/media/tags/CertificationTag.svelte";
  import DurationTag from "$lib/components/media/tags/DurationTag.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import TagBar from "$lib/components/tags/TagBar.svelte";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import type { Snippet } from "svelte";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import MediaItem from "../../components/MediaItem.svelte";
  import UpNextSwipe from "../../progress/_internal/UpNextSwipe.svelte";
  import { mapToMarkAsWatchedTarget } from "./mapToMarkAsWatchedTarget";
  import MovieStartWatchingSwipe from "./MovieStartWatchingSwipe.svelte";

  const {
    entry,
    style,
    sortTag,
    recommendedByTag,
  }: {
    entry: MovieEntry | ShowEntry;
    style: "summary" | "cover";
    sortTag?: Snippet;
    recommendedByTag?: Snippet;
  } = $props();

  const isLargeScreenCards = useLargeScreenCards();
  const isSummary = $derived(
    resolveItemCardStyle(style, $isLargeScreenCards) === "summary",
  );

  const markAsWatchedTarget = $derived(mapToMarkAsWatchedTarget(entry));
  const mediaEntry = $derived.by(() => {
    if ("episode" in entry) {
      return {
        type: "show" as const,
        episode: {
          ...entry.episode,
          season: 1,
          number: 1,
        },
        media: entry,
      };
    }

    return {
      type: entry.type,
      media: entry,
    };
  });

  const commonActionProps = $derived({
    style: "dropdown-item" as const,
    title: entry.title,
  });
</script>

{#snippet action()}
  <MarkAsWatchedAction
    mode="act"
    style="action"
    size="small"
    title={entry.title}
    {...markAsWatchedTarget}
  />
{/snippet}

{#snippet popupActions()}
  <MarkAsWatchedAction
    style="dropdown-item"
    size="small"
    title={entry.title}
    {...markAsWatchedTarget}
  />
  <WatchlistAction {...commonActionProps} type={entry.type} media={entry} />
  <ShareButton
    style="dropdown-item"
    title={entry.title}
    urlOverride={UrlBuilder.media(entry.type, entry.slug)}
    source={{ id: "start-watching-menu", type: entry.type }}
  />
{/snippet}

{#snippet metaTags(hasDuration: boolean, hasRecommendedBy: boolean)}
  <TagBar>
    {#if hasRecommendedBy}
      {@render recommendedByTag?.()}
    {/if}

    <AirDateTag i18n={TagIntlProvider} airDate={entry.airDate} year={entry.year} />

    {#if "episode" in entry}
      <EpisodeCountTag i18n={TagIntlProvider} count={entry.episode.count} />
    {:else if hasDuration}
      <DurationTag i18n={TagIntlProvider} runtime={entry.runtime} />
    {/if}

    {#if entry.certification}
      <CertificationTag certification={entry.certification} />
    {/if}
  </TagBar>
{/snippet}

{#snippet summaryTag()}
  {@render metaTags(true, true)}
{/snippet}

{#snippet hoverTag()}
  {@render metaTags(false, false)}
{/snippet}

{#snippet mediaItem()}
  <MediaItem
    {...mediaEntry}
    {style}
    {popupActions}
    {action}
    {sortTag}
    tag={isSummary ? summaryTag : undefined}
    {hoverTag}
    variant="start"
    source="start-watching"
  />
{/snippet}

{#if "episode" in entry}
  <UpNextSwipe target={markAsWatchedTarget} show={entry} {style}>
    {@render mediaItem()}
  </UpNextSwipe>
{:else}
  <MovieStartWatchingSwipe {style} media={entry}>
    {@render mediaItem()}
  </MovieStartWatchingSwipe>
{/if}
