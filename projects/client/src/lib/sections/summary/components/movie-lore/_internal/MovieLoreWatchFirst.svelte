<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { useAuth } from "$lib/features/auth/stores/useAuth.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MovieLore } from "$lib/requests/models/MovieLore.ts";
  import InlineMarkdown from "$lib/sections/components/markdown/InlineMarkdown.svelte";
  import MovieLoreOptionalTitles from "./MovieLoreOptionalTitles.svelte";
  import MovieLoreProgressRing from "./MovieLoreProgressRing.svelte";
  import MovieLoreUpNext from "./MovieLoreUpNext.svelte";
  import MovieLoreWatchFirstRow from "./MovieLoreWatchFirstRow.svelte";
  import { toLoreAnswerLabel } from "./toLoreAnswerLabel.ts";
  import { toWatchFirstTitles } from "./toWatchFirstTitles.ts";

  const {
    watchFirst,
    earlier,
    previouslyShows,
    watchedIds,
    watchedShowIds,
    isLoading,
  }: {
    watchFirst: NonNullable<MovieLore["watchFirst"]>;
    earlier: MovieLore["earlier"];
    previouslyShows: MovieLore["previouslyShows"];
    watchedIds: ReadonlySet<number>;
    watchedShowIds: ReadonlySet<number>;
    isLoading: boolean;
  } = $props();

  const { isAuthorized } = useAuth();

  const titles = $derived(
    toWatchFirstTitles({
      watchFirst,
      earlier,
      previouslyShows,
      watchedIds,
      watchedShowIds,
    }),
  );

  const { mustWatch, optional, seenCount, nextUp } = $derived(titles);

  const hasShows = $derived(
    [...mustWatch, ...optional].some((title) => title.type === "show"),
  );

  const hasMustWatch = $derived(
    watchFirst.verdict !== "not_needed" && mustWatch.length > 0,
  );
  const isPending = $derived($isAuthorized && isLoading);
  const hasRing = $derived(hasMustWatch && $isAuthorized);

  const answer = $derived(
    toLoreAnswerLabel({
      verdict: watchFirst.verdict,
      totalCount: mustWatch.length,
      unseenCount: mustWatch.length - seenCount,
    }),
  );
</script>

<section class="trakt-movie-lore-watch-first">
  <h3>
    {hasShows
      ? m.header_movie_lore_need_anything()
      : m.header_movie_lore_need_films()}
  </h3>

  <div class="watch-first-card">
    <div class="watch-first-answer" data-has-ring={hasRing}>
      {#if isPending && hasMustWatch}
        <Skeleton
          width="var(--ni-56)"
          height="var(--ni-56)"
          radius="var(--border-radius-pill)"
        />
        <div class="answer-placeholder" aria-hidden="true">
          <Skeleton width="60%" height="var(--ni-24)" />
        </div>
      {:else}
        {#if hasRing}
          <MovieLoreProgressRing {seenCount} totalCount={mustWatch.length} />
        {/if}
        <p class="answer-line bold">{answer}</p>
      {/if}
    </div>

    {#if hasMustWatch && !isPending && nextUp}
      {#key nextUp.key}
        <MovieLoreUpNext title={nextUp} />
      {/key}
    {/if}

    {#if hasMustWatch}
      <div class="watch-first-checklist">
        {#each mustWatch as title (title.key)}
          <MovieLoreWatchFirstRow {title} isLoading={isPending} />
        {/each}
      </div>
    {/if}

    <p class="watch-first-note small secondary">
      <InlineMarkdown text={watchFirst.note} />
    </p>

    {#if optional.length > 0}
      <MovieLoreOptionalTitles titles={optional} isLoading={isPending} />
    {/if}
  </div>
</section>

<style lang="scss">
  .trakt-movie-lore-watch-first {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    .watch-first-card {
      display: flex;
      flex-direction: column;
      gap: var(--gap-m);
      padding: var(--gap-m);
      border-radius: var(--border-radius-l);
      background: var(--recap-card-background);
      box-shadow: inset 0 0 0 var(--border-thickness-xxs) var(--recap-card-ring);

      :global(.trakt-inline-markdown) {
        font-size: inherit;
      }
    }

    .watch-first-answer {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      &[data-has-ring="true"] {
        min-height: var(--ni-56);
      }
    }

    .answer-placeholder {
      display: flex;
      flex: 1;
      align-items: center;
    }

    .answer-line {
      font-size: var(--ni-24);
      line-height: 1.15;
    }

    .watch-first-checklist {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }
  }
</style>
