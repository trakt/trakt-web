<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { LoreV2Chapter } from "$lib/requests/models/LoreV2.ts";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import RecapSource from "../../_internal/RecapSource.svelte";
  import LoreShowAnyway from "./LoreShowAnyway.svelte";
  import LoreWatchForList from "./LoreWatchForList.svelte";
  import type { LoreChapterListProps } from "./LoreChapterListProps.ts";
  import { toCoverPosition } from "./toCoverPosition.ts";
  import { toEntriesLabel } from "./toEntriesLabel.ts";
  import { toHiddenLoreGroups } from "./toHiddenLoreGroups.ts";

  const {
    lore,
    sections,
    watch,
    image,
    pictures,
    revealed,
    focusKey,
    realityLink,
    onPlay,
    onSelect,
    onReveal,
    onRevealWatchFor,
  }: LoreChapterListProps = $props();

  const isOpen = (chapter: LoreV2Chapter) =>
    sections.open.includes(chapter) || revealed.has(chapter.key);

  const before = $derived({
    key: "before",
    heading: m.button_text_before_you_watch(),
    chapters: sections.before,
  });
  const after = $derived({
    key: "after",
    heading: m.text_lore_after_you_watch(),
    chapters: sections.after,
  });
  const groups = $derived(
    [before, after]
      .filter(({ chapters }) => chapters.length > 0)
      .map((group) => ({
        ...group,
        visible: group.chapters.filter(isOpen),
        hidden: toHiddenLoreGroups(
          group.chapters.filter((chapter) => !isOpen(chapter)),
          watch,
        ),
      })),
  );

  const restoreFocus = (element: HTMLElement) => {
    if (element.dataset.loreChapter !== focusKey) return;

    element.focus({ preventScroll: true });
  };
</script>

{#snippet thumb(chapter: LoreV2Chapter)}
  {@const picture = pictures.get(chapter.key)?.at(0)}
  <span
    class="row-thumb"
    class:is-crop={!picture}
    style:--lore-cover-position="{picture?.focus ??
      toCoverPosition(lore.chapters.indexOf(chapter))}%"
  >
    <CrossOriginImage src={picture?.url ?? image} fallback={image} alt="" />
  </span>
{/snippet}

<div class="trakt-lore-chapter-list">
  {#if lore.openingLine}
    <p class="lore-opening" dir="auto">{lore.openingLine}</p>
  {/if}

  {#if lore.story}
    <span class="lore-play">
      <Button
        label={m.button_text_lore_play_story()}
        style="outline"
        color="default"
        text="none"
        onclick={onPlay}
      >
        {m.button_text_lore_play_story()}
        {#snippet icon()}<PlayArrowIcon />{/snippet}
      </Button>
    </span>
  {/if}

  {#if lore.watchFor.length > 0}
    <LoreWatchForList
      items={lore.watchFor}
      {watch}
      {revealed}
      onReveal={onRevealWatchFor}
    />
  {/if}

  {#each groups as group (group.key)}
    <section>
      <h3>{group.heading}</h3>
      <ul>
        {#each group.visible as chapter (chapter.key)}
          <li>
            <button
              type="button"
              class="lore-row"
              data-lore-chapter={chapter.key}
              use:restoreFocus
              onclick={() => onSelect(chapter.key)}
            >
              {@render thumb(chapter)}
              <span class="row-copy">
                <span class="bold" dir="auto">{chapter.title}</span>
                <span class="secondary" dir="auto">
                  {chapter.teaser ?? toEntriesLabel(chapter.entryCount)}
                </span>
                {#if chapter.reveals === "beyond"}
                  <span class="row-note small">{m.header_lore_beyond()}</span>
                {/if}
              </span>
              <span class="row-end">
                {#if chapter.isLocked}
                  <LockIcon />
                  <span class="visually-hidden">VIP</span>
                {:else}
                  <span class="row-caret" aria-hidden="true">
                    <CaretRightIcon />
                  </span>
                {/if}
              </span>
            </button>
          </li>
        {/each}
        {#each group.hidden as { note, isLocked, keys } (`${note}-${isLocked}`)}
          {@const name = isLocked
            ? toPluralMessage(
                keys.length,
                m.text_lore_more_with_vip_one,
                m.text_lore_more_with_vip_other,
              )
            : m.text_lore_hidden({ count: keys.length })}
          <li>
            <div class="lore-row is-closed">
              <span class="row-copy">
                <span class="bold">{name}</span>
                {#if note}
                  <span class="secondary">{note}</span>
                {/if}
              </span>
              {#if isLocked}
                <span class="row-end"><LockIcon /></span>
              {:else}
                <LoreShowAnyway
                  name={note ? `${name}, ${note}` : name}
                  onclick={() => onReveal(keys)}
                />
              {/if}
            </div>
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  {#if realityLink}
    <div class="lore-reality">
      <Link
        href={realityLink.href}
        noscroll={realityLink.noscroll}
        replacestate={realityLink.replacestate}
        color="inherit"
      >
        <span class="row-copy">
          <span class="bold">{m.header_reality_check()}</span>
          <span class="secondary">{m.text_lore_reality_check()}</span>
        </span>
        <span class="row-caret" aria-hidden="true">
          <CaretRightIcon />
        </span>
      </Link>
    </div>
  {/if}

  {#if lore.attribution}
    <RecapSource attribution={lore.attribution} />
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-lore-chapter-list {
    display: flex;
    flex-direction: column;
    gap: var(--ni-32);
    container-type: inline-size;

    .lore-opening {
      font-size: var(--font-size-title);
      line-height: 1.4;
      font-weight: 500;
      text-wrap: pretty;
      overflow-wrap: anywhere;
    }

    .lore-play :global(.trakt-button) {
      min-height: var(--ni-44);
    }

    ul {
      margin: var(--gap-xs) 0 0;
      padding: 0;
      list-style: none;
    }

    li,
    .lore-reality {
      border-block-start: var(--border-thickness-xxs) solid
        color-mix(in srgb, var(--color-text-primary) 10%, transparent);
    }

    .lore-row {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
      width: 100%;
      min-height: var(--ni-80);
      padding: var(--ni-12) 0;
    }

    button.lore-row {
      appearance: none;
      background: none;
      border: 0;
      font: inherit;
      color: inherit;
      text-align: start;
      cursor: pointer;
      border-radius: var(--border-radius-s);
      -webkit-tap-highlight-color: transparent;
      transition: transform var(--transition-increment) ease-out;

      &:active {
        transform: scale(0.98);
      }

      &:focus-visible {
        outline: var(--border-thickness-xs) solid currentColor;
        outline-offset: var(--ni-2);
      }

      @include for-mouse {
        &:hover {
          .bold {
            color: var(--color-text-emphasis);
          }

          .row-end {
            opacity: 1;
          }
        }
      }
    }

    .lore-row.is-closed {
      flex-wrap: wrap;
      min-height: var(--ni-72);

      .row-copy {
        min-width: min(var(--ni-128), 100%);
      }
    }

    .row-thumb {
      flex-shrink: 0;
      width: min(var(--ni-80), 20vw);
      aspect-ratio: 10 / 7;
      overflow: hidden;
      border-radius: var(--border-radius-m);
      background: var(--color-card-background);

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: var(--lore-cover-position) 30%;
      }

      &.is-crop :global(img) {
        transform: scale(2);
        transform-origin: var(--lore-cover-position) 35%;
      }
    }

    @container (max-width: 18rem) {
      .row-thumb {
        display: none;
      }
    }

    .row-copy {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ni-2);
      min-width: 0;
      overflow-wrap: anywhere;

      .bold {
        hyphens: auto;
        hyphenate-limit-chars: 14 6 6;
      }
    }

    .row-note {
      color: var(--color-text-emphasis);
    }

    .row-end,
    .row-caret {
      display: flex;
      flex-shrink: 0;
      opacity: 0.55;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    .lore-reality :global(.trakt-link) {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
      padding-block: var(--ni-14);
      text-decoration: none;

      &:active {
        transform: scale(0.98);
      }

      @include for-mouse {
        &:hover {
          color: var(--color-text-emphasis);
        }
      }
    }

    .visually-hidden {
      @include visually-hidden;
    }
  }
</style>
