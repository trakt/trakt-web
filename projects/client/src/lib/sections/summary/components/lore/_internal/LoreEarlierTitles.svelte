<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { useAuth } from "$lib/features/auth/stores/useAuth.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { untrack } from "svelte";
  import MovieLoreOptionalTitles from "../../movie-lore/MovieLoreOptionalTitles.svelte";
  import MovieLoreWatchlistAll from "../../movie-lore/MovieLoreWatchlistAll.svelte";
  import { toLockedTease } from "../../movie-lore/toLockedTease.ts";
  import { toLoreAnswerLabel } from "../../movie-lore/toLoreAnswerLabel.ts";
  import { toWatchFirstTitles } from "../../movie-lore/toWatchFirstTitles.ts";
  import { toLoreShows } from "../../movie-lore/toLoreShows.ts";
  import { useLoreTitles } from "../../movie-lore/useLoreTitles.ts";
  import { hasLoreRecap } from "./hasLoreRecap.ts";
  import LoreEarlierTitle from "./LoreEarlierTitle.svelte";
  import type { LoreEarlierTitlesProps } from "./LoreEarlierTitlesProps.ts";
  import LoreRow from "./LoreRow.svelte";

  const {
    lore,
    hasWatched,
    isRecapFocused,
    onRecap,
  }: LoreEarlierTitlesProps = $props();

  const { isAuthorized } = useAuth();
  const loreTitles = useLoreTitles({
    lore$: fromRune(() => lore),
    shows: untrack(() => toLoreShows(lore)),
  });

  const watchFirst = $derived(lore.watchFirst);
  const isNeeded = $derived(
    watchFirst !== null && watchFirst.verdict !== "not_needed",
  );
  const titles = $derived(toWatchFirstTitles($loreTitles.titles));
  const mustWatch = $derived(isNeeded ? titles.mustWatch : []);
  const optional = $derived(
    isNeeded ? titles.optional : [...titles.mustWatch, ...titles.optional],
  );
  const unseen = $derived(mustWatch.filter(({ isSeen }) => !isSeen));
  const isPending = $derived($isAuthorized && $loreTitles.isLoading);
  const canSaveAll = $derived(
    !isPending && unseen.length > 0 &&
      unseen.every(({ type }) => type === "movie"),
  );
  const hasShows = $derived(
    [...mustWatch, ...optional].some(({ type }) => type === "show"),
  );

  const question = $derived(
    hasShows
      ? m.header_movie_lore_need_anything()
      : m.header_movie_lore_need_films(),
  );
  const lockedCount = $derived(lore.locked?.previously ?? 0);
  const recapCaption = $derived.by(() => {
    if (lockedCount > 0) {
      return toLockedTease({ lore: 0, previously: lockedCount });
    }

    return lore.previouslyShows.length > 0
      ? m.text_movie_lore_previously_caption_titles()
      : m.text_movie_lore_previously_caption();
  });
</script>

{#snippet note()}
  {#if watchFirst && !hasWatched}
    <p class="secondary"><InlineMarkdown text={watchFirst.note} /></p>
  {/if}
{/snippet}

<section class="trakt-lore-earlier-titles">
  {#if watchFirst}
    <div>
      <h3 class:secondary={!hasWatched}>
        {hasWatched ? m.header_lore_watch_first() : question}
      </h3>
      {#if !hasWatched}
        <div class="earlier-answer">
          {#if isPending && isNeeded}
            <Skeleton width="60%" height="var(--font-size-title)" />
          {:else}
            <span class="title">
              {toLoreAnswerLabel({
                verdict: watchFirst.verdict,
                totalCount: mustWatch.length,
                unseenCount: unseen.length,
              })}
            </span>
          {/if}
        </div>
      {/if}
    </div>

    {#if mustWatch.length === 1}
      <div class="earlier-single">
        {#each mustWatch as title (title.key)}
          <LoreEarlierTitle {title} />
          <div class="earlier-single-copy">
            <p class="bold">{title.item.title}</p>
            {@render note()}
          </div>
        {/each}
      </div>
    {:else}
      {#if mustWatch.length > 1}
        <SectionList
          id={{ scope: "lore-earlier-titles" }}
          items={[...mustWatch]}
          title={null}
          variant="inline"
        >
          {#snippet item(title)}
            <LoreEarlierTitle {title} />
          {/snippet}
        </SectionList>
      {/if}
      {@render note()}
    {/if}

    {#if canSaveAll}
      <RenderFor audience="authenticated">
        <div class="earlier-save">
          <MovieLoreWatchlistAll films={unseen.map(({ item }) => item)} />
        </div>
      </RenderFor>
    {/if}

    {#if optional.length > 0}
      <MovieLoreOptionalTitles titles={optional} isLoading={isPending} />
    {/if}
  {/if}

  {#if hasLoreRecap(lore)}
    <div class="earlier-recap">
      <LoreRow
        title={m.header_movie_lore_previously()}
        teaser={recapCaption}
        isLocked={lockedCount > 0}
        isFocused={isRecapFocused}
        onclick={onRecap}
      />
    </div>
  {/if}
</section>

<style lang="scss">
  .trakt-lore-earlier-titles {
    --width-override-card: min(var(--ni-128), 36vw);
    --height-override-card-cover: calc(var(--width-override-card) * 1.5);
    --height-override-card: calc(
      var(--height-override-card-cover) + var(--height-card-footer-sm)
    );
    --height-list: calc(
      var(--height-override-card) + var(--layout-scrollbar-width)
    );

    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    min-width: 0;

    .earlier-answer {
      min-height: var(--ni-28);
      margin-block-start: var(--ni-4);
    }

    .earlier-save {
      display: flex;

      :global(.trakt-button) {
        height: auto;
        min-height: var(--ni-44);
        min-width: 0;
        max-width: 100%;
      }

      :global(.trakt-button::before) {
        height: 100%;
      }

      :global(.trakt-button .button-label p) {
        overflow: visible;
        white-space: normal;
        overflow-wrap: anywhere;
      }
    }

    .earlier-single {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gap-m);
    }

    .earlier-single-copy {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--gap-xs);
      min-width: min(var(--ni-128), 100%);
      overflow-wrap: anywhere;
    }

    .earlier-recap {
      border-block: var(--border-thickness-xxs) solid
        color-mix(in srgb, var(--color-text-primary) 10%, transparent);
    }
  }
</style>
