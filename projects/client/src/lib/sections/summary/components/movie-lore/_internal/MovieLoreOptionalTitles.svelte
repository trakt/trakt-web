<script lang="ts">
  import CollapseIcon from "$lib/components/lists/section-list/CollapseIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { Accordion } from "bits-ui";
  import MovieLoreWatchFirstRow from "./MovieLoreWatchFirstRow.svelte";
  import type { WatchFirstTitle } from "./WatchFirstTitle.ts";

  const STACK_SIZE = 3;

  const { titles, isLoading }: {
    titles: ReadonlyArray<WatchFirstTitle>;
    isLoading: boolean;
  } = $props();

  let value = $state("");

  const isOpen = $derived(value !== "");
  const stack = $derived(titles.slice(0, STACK_SIZE));
  const hasShows = $derived(titles.some(({ type }) => type === "show"));

  const label = $derived(
    hasShows
      ? toPluralMessage(
          titles.length,
          m.text_movie_lore_optional_titles_one,
          m.text_movie_lore_optional_titles_other,
        )
      : toPluralMessage(
          titles.length,
          m.text_movie_lore_optional_films_one,
          m.text_movie_lore_optional_films_other,
        ),
  );
</script>

<div class="trakt-movie-lore-optional-titles">
<Accordion.Root
  type="single"
  {value}
  onValueChange={(next) => (value = next)}
>
  <Accordion.Item value="optional" class="optional-item">
    <Accordion.Header level={4} class="optional-heading">
      <Accordion.Trigger class="optional-trigger">
        <span class="optional-stack" aria-hidden="true">
          {#each stack as title (title.key)}
            <span class="optional-poster">
              {#if title.item.poster}
                <CrossOriginImage src={title.item.poster} alt="" />
              {/if}
            </span>
          {/each}
        </span>
        <span class="optional-label bold">{label}</span>
        <span class="optional-caret" class:is-open={isOpen} aria-hidden="true">
          <CollapseIcon
            state={isOpen ? "expanded" : "collapsed"}
            variant="bare"
            size={20}
          />
        </span>
      </Accordion.Trigger>
    </Accordion.Header>

    <Accordion.Content class="optional-content">
      {#if isOpen}
        {#each titles as title (title.key)}
          <MovieLoreWatchFirstRow {title} {isLoading} />
        {/each}
      {/if}
    </Accordion.Content>
  </Accordion.Item>
</Accordion.Root>
</div>

<style lang="scss">
  .trakt-movie-lore-optional-titles {
    :global(.optional-item) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    :global(.optional-heading) {
      display: flex;
      margin: 0;
    }

    :global(.optional-trigger) {
      all: unset;
      box-sizing: border-box;
      display: flex;
      flex: 1;
      align-items: center;
      gap: var(--gap-s);
      min-width: 0;
      min-height: var(--ni-52);
      padding: var(--ni-6) var(--ni-14);
      border-radius: var(--border-radius-m);
      background: color-mix(in srgb, var(--color-text-primary) 4%, transparent);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;

      &:focus-visible {
        outline: var(--border-thickness-xs) solid currentColor;
        outline-offset: var(--ni-2);
      }
    }

    :global(.optional-content[data-state="open"]) {
      animation: optional-content-in calc(var(--transition-increment) * 2)
        ease-out;
    }

    .optional-stack {
      display: flex;
      flex-shrink: 0;
    }

    .optional-poster {
      width: var(--ni-28);
      aspect-ratio: 2 / 3;
      border-radius: var(--ni-6);
      background-color: var(--purple-800);
      box-shadow: 0 0 0 var(--border-thickness-s) var(--color-card-background);
      overflow: hidden;

      &:not(:first-child) {
        margin-inline-start: calc(-1 * var(--ni-10));
      }

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .optional-label {
      flex: 1;
      min-width: 0;
    }

    .optional-caret {
      display: flex;
      flex-shrink: 0;
      color: var(--color-text-secondary);

      &.is-open {
        color: var(--color-text-emphasis);
      }
    }
  }

  @keyframes -global-optional-content-in {
    from {
      opacity: 0;
    }
  }
</style>
