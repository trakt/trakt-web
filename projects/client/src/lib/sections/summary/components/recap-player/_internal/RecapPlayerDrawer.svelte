<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { onMount } from "svelte";
  import RecapDrawerShell from "../../_internal/RecapDrawerShell.svelte";
  import RecapSource from "../../_internal/RecapSource.svelte";
  import RecapChapters from "../../_internal/RecapChapters.svelte";
  import RecapInDepth from "../../_internal/RecapInDepth.svelte";
  import RecapSpoilerGuard from "../../_internal/RecapSpoilerGuard.svelte";
  import { splitRecapSummary } from "../../_internal/splitRecapSummary.ts";
  import { useRecapSpoilerGuard } from "../../recap/useRecapSpoilerGuard.ts";
  import { useShowRecapStory } from "../../recap/useShowRecapStory.ts";
  import { useStoryScenes } from "../useStoryScenes.ts";
  import RecapMoments from "./RecapMoments.svelte";
  import RecapPlayer from "./RecapPlayer.svelte";
  import type { RecapPlayerDrawerProps } from "./RecapPlayerDrawerProps.ts";
  import RecapStandings from "./RecapStandings.svelte";
  import { toRecapLengthLabel } from "./toRecapLengthLabel.ts";

  type Playing = { from: "season" | "start"; key?: string };

  const { recap, scenes, show, seasons, isVip, onClose }:
    RecapPlayerDrawerProps = $props();

  const { track: trackOpen } = useTrack(AnalyticsEvent.RecapOpen);
  const { track: trackReveal } = useTrack(AnalyticsEvent.RecapReveal);
  const { track: trackStory } = useTrack(AnalyticsEvent.RecapStory);

  onMount(() => trackOpen());

  function onReveal() {
    isRevealed = true;
    trackReveal();
  }

  function play(next: Playing) {
    playing = next;
    trackStory({ action: "start", from: next.from });
  }

  const season = $derived(recap.season);
  const hasStory = $derived(season > 1 && recap.hasStory);
  const storyTarget = fromRune(() => ({
    slug: show.slug,
    through: season,
    enabled: hasStory && isVip,
  }));
  const { story } = useShowRecapStory(storyTarget);
  const storyScenes = useStoryScenes(storyTarget);

  const seasonEntry = $derived(seasons.find(({ number }) => number === season));
  const guard = $derived(
    seasonEntry ? useRecapSpoilerGuard({ show, season: seasonEntry }) : undefined,
  );
  const isSpoilerHidden = $derived(guard?.isSpoilerHidden);
  const watched = $derived(guard?.watched);

  let isRevealed = $state(false);
  let playing = $state<Playing>();

  const isGuarded = $derived($isSpoilerHidden !== false && !isRevealed);
  const spoilerMessage = $derived(
    ($watched ?? 0) > 0
      ? m.text_recap_spoiler_partial({
          watched: $watched ?? 0,
          total: seasonEntry?.episodes.aired ?? 0,
          number: season,
        })
      : m.text_recap_spoiler_unwatched({ number: season }),
  );

  const duration = $derived(toRecapLengthLabel([scenes]));
  const storyLabel = $derived.by(() => {
    if (!hasStory || $storyScenes === null) return undefined;

    return [
      m.button_text_recap_from_start(),
      $storyScenes ? toRecapLengthLabel($storyScenes) : duration,
    ].join(" · ");
  });
  const canPlayStory = $derived($storyScenes != null);
  const earlierSeasons = $derived(
    ($story?.segments ?? [])
      .filter((segment) => segment.season < season)
      .map((segment) => ({
        key: `story-${segment.season}`,
        title: seasonLabel(segment.season),
        body: segment.text,
      })),
  );
  const played = $derived(
    playing?.from === "start" && $storyScenes ? $storyScenes : [scenes],
  );
  const storyOffer = $derived(
    storyLabel && playing?.from === "season" && (canPlayStory || !isVip)
      ? {
          label: storyLabel,
          isLocked: !isVip,
          onPlay: () => play({ from: "start" }),
        }
      : undefined,
  );
</script>

<RecapDrawerShell
  {onClose}
  {isVip}
  image={show.cover.url.medium}
  heading={m.header_season_recap({ title: show.title })}
  label={m.text_recap_meta_pair({
    first: seasonLabel(season),
    second: TagIntlProvider.toEpisodeCount(
      seasonEntry?.episodes.count ?? 0,
    ),
  })}
  {duration}
>
  <RecapSpoilerGuard {isGuarded} message={spoilerMessage} {onReveal}>
    <div class="trakt-recap-view">
      <div class="recap-actions">
        <Button
          label={m.button_text_recap_play()}
          style="outline"
          color="default"
          text="none"
          onclick={() => play({ from: "season" })}
        >
          {m.button_text_recap_play()}
          {#snippet icon()}<PlayArrowIcon />{/snippet}
        </Button>
        {#if storyLabel && isVip}
          <span class="recap-from-start" class:is-loading={!canPlayStory}>
            <Button
              label={storyLabel}
              style="ghost"
              size="normal"
              color="default"
              text="none"
              onclick={() => play({ from: "start" })}
            >
              {storyLabel}
            </Button>
          </span>
        {/if}
      </div>

      <p class="recap-lead" dir="auto">
        <InlineMarkdown text={splitRecapSummary(recap.summary).lead} />
      </p>

      {#if scenes.moments.length > 0}
        <RecapMoments
          moments={scenes.moments}
          onPlay={(key) => play({ from: "season", key })}
        />
      {/if}

      <RecapStandings standings={scenes.standings} />
      <RecapInDepth chapters={recap.chapters} />

      {#if earlierSeasons.length > 0}
        <section class="recap-earlier">
          <h3>{m.header_recap_earlier_seasons()}</h3>
          <RecapChapters chapters={earlierSeasons} />
        </section>
      {/if}

      {#if recap.attribution}
        <RecapSource attribution={recap.attribution} />
      {/if}
    </div>
  </RecapSpoilerGuard>
</RecapDrawerShell>

{#if playing}
  {@const { from } = playing}
  {#key from}
    <RecapPlayer
      {show}
      {seasons}
      recaps={played}
      startKey={playing.key}
      {storyOffer}
      onComplete={() => trackStory({ action: "complete", from })}
      onClose={() => (playing = undefined)}
    />
  {/key}
{/if}

<style>
  .trakt-recap-view {
    display: flex;
    flex-direction: column;
    gap: var(--ni-32);

    /* Text fades out under the close button once the hero has scrolled away. */
    @supports (animation-timeline: scroll()) {
      &::before {
        content: "";
        position: sticky;
        inset-block-start: calc(
          -1 * (var(--drawer-header-overlay-height, 0px) + var(--gap-xs))
        );
        z-index: 1;
        flex-shrink: 0;
        height: var(--ni-96);
        margin-block: calc(-1 * var(--ni-96)) calc(-1 * var(--ni-32));
        margin-inline: calc(-1 * var(--drawer-padding, 0px));
        background: linear-gradient(
          var(--color-drawer-background) 45%,
          transparent
        );
        pointer-events: none;
        opacity: 0;
        animation: recap-header-fade linear both;
        animation-timeline: scroll();
        animation-range: var(--ni-160) var(--ni-240);
      }
    }

    .recap-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gap-s);
    }

    .recap-from-start {
      transition: opacity var(--transition-increment) ease-out;

      &.is-loading {
        visibility: hidden;
        opacity: 0;
      }
    }

    .recap-lead {
      line-height: 1.5;
      text-wrap: pretty;
    }

    .recap-earlier {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }
  }

  @keyframes recap-header-fade {
    to {
      opacity: 1;
    }
  }
</style>
