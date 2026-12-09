<script lang="ts">
  import FaceSwapIcon from "$lib/components/icons/FaceSwapIcon.svelte";
  import ArtworkPlaceholder from "$lib/components/skeleton/ArtworkPlaceholder.svelte";
  import FlipCard from "$lib/components/card/FlipCard.svelte";
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import type { Snippet } from "svelte";
  import type { PersonPortrait } from "./PersonPortrait.ts";

  type PersonPortraitFlipProps = {
    person: PersonSummary;
    /** Null while the portrait is still on its way: the box holds a placeholder. */
    portrait: PersonPortrait | null;
    isFlipped: boolean;
    tags?: Snippet;
  };

  let {
    person,
    portrait,
    isFlipped = $bindable(),
    tags,
  }: PersonPortraitFlipProps = $props();

  const headshot = $derived(person.headshot.url.medium);

  const hasLabel = $derived(portrait?.character != null);

  let titleFits = $state(false);

  const swapLabel = $derived.by(() => {
    if (!isFlipped) return m.button_label_show_person_photo({ name: person.name });
    if (!portrait?.character) return m.button_label_show_character_portrait_unknown();

    return m.button_label_show_character_portrait({
      character: portrait.character,
    });
  });

  function settle(
    _node: HTMLElement,
    onsettledchange: (isSettled: boolean) => void,
  ) {
    onsettledchange(true);

    return { destroy: () => onsettledchange(false) };
  }

  /*
    The title shows only whole: it joins the label when character, separator
    and title all fit on one line, and is taken out of the flow otherwise.
  */
  function fitTitle(label: HTMLElement, _key: string) {
    const measure = () => {
      const container = label.parentElement;
      const character = label.querySelector<HTMLElement>(".label-character");
      const title = label.querySelector<HTMLElement>(".label-title");
      if (!container || !character || !title) {
        titleFits = false;
        return;
      }

      const style = getComputedStyle(label);
      const chrome =
        parseFloat(style.paddingInlineStart) +
        parseFloat(style.paddingInlineEnd) +
        parseFloat(style.columnGap || "0");
      const room = container.clientWidth - 2 * parseFloat(style.insetInlineStart);
      const fits = character.scrollWidth + title.scrollWidth + chrome <= room;

      titleFits = fits;
    };

    const observer = new ResizeObserver(measure);
    if (label.parentElement) observer.observe(label.parentElement);
    measure();

    return {
      update: measure,
      destroy: () => observer.disconnect(),
    };
  }

  const toggle = () => (isFlipped = !isFlipped);
</script>

<SummaryPoster src={headshot} alt={person.name} {tags} isPriority>
  {#snippet stage({ onsettledchange })}
    <div class="person-portrait-flip" use:settle={onsettledchange}>
      {#if !portrait}
        <div class="portrait-placeholder">
          <ArtworkPlaceholder radius="var(--summary-poster-radius)" />
        </div>
      {:else}
      <FlipCard {isFlipped}>
        {#snippet front()}
          <CrossOriginImage
            src={portrait.url}
            alt={person.name}
            loading="eager"
            animate={false}
          />
        {/snippet}
        {#snippet back()}
          <CrossOriginImage
            src={headshot}
            alt={person.name}
            loading="eager"
            animate={false}
          />
        {/snippet}
      </FlipCard>

      <button
        class="photo-hit"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        onclick={toggle}
      ></button>

      {#if hasLabel}
        <p
          class="portrait-label"
          data-hidden={isFlipped}
          data-title-fits={titleFits}
          use:fitTitle={`${portrait.character}${portrait.title}`}
        >
          <span class="label-character">
            {m.person_portrait_label_as_character({
              character: portrait.character ?? "",
            })}
          </span>
          {#if portrait.title}
            <span class="label-title">· {portrait.title}</span>
          {/if}
        </p>
      {/if}

      <button
        class="portrait-swap"
        type="button"
        aria-label={swapLabel}
        onclick={toggle}
      >
        <FaceSwapIcon {isFlipped} />
      </button>
      {/if}
    </div>
  {/snippet}
</SummaryPoster>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .person-portrait-flip {
    --corner-inset: var(--ni-10);

    position: absolute;
    top: 0;
    inset-inline: 0;
    aspect-ratio: var(--poster-aspect-ratio);

    --height-flip-card: 100%;
    --border-radius-flip-card: var(--summary-poster-radius);

    :global(.trakt-flip-card) {
      height: 100%;
      grid-template: 100% / 100%;
    }

    :global(.flip-card-face) {
      min-width: 0;
      min-height: 0;
    }

    .portrait-placeholder {
      position: absolute;
      inset: 0;

      border-radius: var(--summary-poster-radius);
      box-shadow: var(--summary-poster-shadow, var(--shadow-raised));
    }

    :global(.trakt-flip-card img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;

      border-radius: var(--summary-poster-radius);
      box-shadow: var(--summary-poster-shadow, var(--shadow-raised));
    }
  }

  .photo-hit {
    position: absolute;
    inset: 0;

    padding: 0;
    border: 0;
    border-radius: var(--summary-poster-radius);
    background: none;

    cursor: pointer;
  }

  .portrait-label {
    position: absolute;
    inset-inline: var(--ni-12);
    bottom: var(--ni-12);
    margin-inline: auto;
    width: fit-content;
    max-width: calc(100% - var(--ni-12) * 2);

    display: flex;
    gap: var(--ni-4);
    padding: var(--ni-6) var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-xl);
    background: var(--color-background-cover-tag);
    box-shadow: var(--shadow-cover-tag);
    backdrop-filter: blur(var(--ni-12));
    -webkit-backdrop-filter: blur(var(--ni-12));

    color: var(--shade-10);
    white-space: nowrap;

    opacity: 1;
    transition: opacity var(--transition-increment) ease-in-out;
    pointer-events: none;

    &[data-hidden="true"] {
      opacity: 0;
    }

    .label-character,
    .label-title {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;

      font-size: var(--ni-12);
      line-height: var(--ni-16);
      font-weight: 600;
    }

    /* The title shows whole or not at all; the character takes what is left. */
    .label-title {
      flex: none;
      opacity: 0.7;
    }

    &[data-title-fits="false"] .label-title {
      position: absolute;
      visibility: hidden;
    }

    .label-character {
      flex-shrink: 1;
    }
  }

  .portrait-swap {
    position: absolute;
    inset-block-start: var(--corner-inset);
    inset-inline-end: var(--corner-inset);

    display: grid;
    place-items: center;

    width: var(--ni-32);
    height: var(--ni-32);
    padding: 0;
    box-sizing: border-box;

    border: 0;
    border-radius: 50%;
    background: var(--color-background-cover-tag);
    box-shadow: var(--shadow-cover-tag);
    backdrop-filter: blur(var(--ni-12));
    -webkit-backdrop-filter: blur(var(--ni-12));

    color: var(--shade-10);
    cursor: pointer;

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-text-primary);
      outline-offset: var(--ni-2);
    }

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }
  }
</style>
