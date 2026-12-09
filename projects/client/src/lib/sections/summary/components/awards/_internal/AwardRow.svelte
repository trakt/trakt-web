<script lang="ts">
  import LaurelIcon from "$lib/components/icons/LaurelIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { AwardNomination } from "./models/AwardNomination.ts";
  import { toAwardCategoryName } from "./toAwardCategoryName.ts";

  const {
    nomination,
    variant,
    marker = "laurel",
  }: {
    nomination: AwardNomination;
    variant: "title" | "person";
    /** A win marked with a gold dot instead of the laurel, for compact rows. */
    marker?: "laurel" | "dot";
  } = $props();

  type Credit = { key: string; href: string; text: string };

  const category = $derived(toAwardCategoryName(nomination.category));
  const isWon = $derived(nomination.won === true);
  const outcome = $derived(
    isWon ? m.text_award_won() : m.text_award_nominated(),
  );

  const credits: ReadonlyArray<Credit> = $derived.by(() => {
    if (variant === "title") {
      return nomination.people.map((person) => ({
        key: `person-${person.id}`,
        href: UrlBuilder.people(person.slug),
        text: person.name,
      }));
    }

    const media = nomination.media;
    if (!media) return [];

    return [
      {
        key: `media-${media.id}`,
        href: UrlBuilder.media(media.type, media.slug),
        text: media.year ? `${media.title} (${media.year})` : media.title,
      },
    ];
  });

  const hasCredits = $derived(variant === "person" || credits.length > 0);
</script>

<li class="trakt-award-row" class:is-won={isWon}>
  <span class="row-status" aria-hidden="true">
    {#if isWon && marker === "laurel"}
      <LaurelIcon />
    {:else}
      <span class="row-dot" class:is-gold={isWon}></span>
    {/if}
  </span>

  <span class="row-text">
    <span class="row-category"
      >{category}<span class="row-outcome">{`, ${outcome}`}</span></span
    >

    {#if hasCredits}
      <span class="row-credits"
        >{#if variant === "person"}<span class="row-year"
            >{nomination.year}</span
          >{/if}{#each credits as credit (credit.key)}<span
            class="row-credit"
            ><Link href={credit.href} color="inherit" underline="always"
              >{credit.text}</Link
            ></span
          >{/each}</span
      >
    {/if}
  </span>
</li>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /*
    One quiet row per nomination: a status mark, the category, and the people
    it credits. Gold is kept for the win laurel alone, so a long list reads as
    a list rather than a wall of pills.
  */
  .trakt-award-row {
    display: grid;
    grid-template-columns: var(--ni-20) minmax(0, 1fr);
    column-gap: var(--ni-12);
    align-items: start;

    padding-block: var(--ni-11);

    & + :global(.trakt-award-row) {
      border-block-start: var(--ni-1) solid
        color-mix(in srgb, var(--color-foreground) 4%, transparent);
    }
  }

  /* Centred on the category's first line, whatever wraps under it. */
  .row-status {
    display: flex;
    align-items: center;
    justify-content: center;
    height: calc(var(--ni-1) * 21);

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
      color: var(--color-award-gold);
    }
  }

  .row-dot {
    width: var(--ni-6);
    height: var(--ni-6);
    border-radius: 50%;
    background-color: var(--color-award-ink-dot);

    &.is-gold {
      background-color: var(--color-award-gold);
    }
  }

  .row-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .row-category {
    font-size: calc(var(--ni-1) * 15);
    line-height: calc(var(--ni-1) * 21);
    font-weight: 500;
    color: var(--color-award-ink);

    .is-won & {
      font-weight: 700;
      color: var(--color-text-primary);
    }
  }

  .row-outcome {
    @include visually-hidden;
  }

  .row-credits,
  .row-credits span {
    font-size: calc(var(--ni-1) * 13);
    line-height: calc(var(--ni-1) * 19);
  }

  .row-credits {
    color: var(--color-award-ink-quiet);
    overflow-wrap: anywhere;
  }

  .row-year {
    font-variant-numeric: tabular-nums;
  }

  /* Separators sit outside the links, so they never pick up the underline. */
  .row-credit + .row-credit::before {
    content: ", ";
  }

  .row-year + .row-credit::before {
    content: " · ";
  }

  /* Names read as links without purple: underlined, brightening on hover. */
  .row-credit :global(.trakt-link) {
    color: var(--color-award-ink-names);
    text-decoration-line: underline;
    text-decoration-thickness: var(--ni-1);
    text-decoration-color: var(--color-award-ink-faint);
    text-underline-offset: var(--ni-3);
    transition: var(--transition-increment) ease-in-out;
    transition-property: color, text-decoration-color;

    @include for-mouse {
      &:hover {
        color: var(--color-text-primary);
        text-decoration-color: var(--color-text-primary);
      }
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-award-focus);
      outline-offset: var(--ni-2);
      border-radius: var(--ni-2);
    }
  }
</style>
