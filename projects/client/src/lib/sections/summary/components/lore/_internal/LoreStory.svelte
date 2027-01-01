<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import LoreStoryDialog from "../../_internal/LoreStoryDialog.svelte";
  import LoreFullStoryPicture from "./LoreFullStoryPicture.svelte";
  import LoreStoryProgress from "./LoreStoryProgress.svelte";
  import type { LoreStoryProps } from "./LoreStoryProps.ts";
  import { toCoverPosition } from "./toCoverPosition.ts";
  import { toEntriesLabel } from "./toEntriesLabel.ts";
  import { toFormLabel } from "./toFormLabel.ts";
  import { toSourceLabel } from "./toSourceLabel.ts";
  import { toStoryCards } from "./toStoryCards.ts";

  const {
    chapter,
    next,
    source,
    image,
    pictures,
    onComplete,
    onNextChapter,
    onAllChapters,
    onClose,
  }: LoreStoryProps = $props();

  const cards = $derived(toStoryCards(chapter, next));

  let position = $state(0);
  let hasCompleted = false;

  const index = $derived(Math.min(position, cards.length - 1));
  const card = $derived(cards.at(index));
  const activePicture = $derived(
    Math.floor((index * pictures.length) / cards.length),
  );

  function step(delta: number) {
    if (delta === 0) return;

    if (index + delta >= cards.length) {
      onClose();
      return;
    }

    position = Math.max(0, index + delta);

    if (position === cards.length - 1 && !hasCompleted) {
      hasCompleted = true;
      onComplete();
    }
  }
</script>

<LoreStoryDialog
  label={m.label_lore_story({ title: chapter.title })}
  title={chapter.title}
  cardKey={card?.key}
  canStep={(delta) => index + delta >= 0}
  onStep={step}
  {onClose}
>
  {#snippet art()}
    <div class="story-art">
      {#each pictures as scene, move (scene.key)}
        <LoreFullStoryPicture
          {scene}
          {move}
          cover={image}
          isActive={move === activePicture}
          isRunning
          isDimmed={false}
        />
      {:else}
        <div
          class="story-cover"
          style:--lore-cover-position="{toCoverPosition(index)}%"
        >
          <CrossOriginImage src={image} alt="" />
        </div>
      {/each}
    </div>
  {/snippet}
  {#snippet progress()}
    <LoreStoryProgress segments={cards} position={index} />
  {/snippet}
  {#if card?.kind === "intro"}
    {#if toFormLabel(card.chapter.form)}
      <p class="story-eyebrow secondary">
        {toFormLabel(card.chapter.form)}
      </p>
    {/if}
    <h2 dir="auto">{card.chapter.title}</h2>
    <p dir="auto">
      {card.chapter.teaser ?? toEntriesLabel(card.chapter.entryCount)}
    </p>
  {:else if card?.kind === "entry"}
    {#if chapter.form === "readings"}
      <p class="story-eyebrow secondary">
        {m.text_lore_reading({ number: index })}
      </p>
    {/if}
    {#if card.entry.when}
      <p class="story-eyebrow secondary">{card.entry.when}</p>
    {/if}
    <h2 dir="auto">{card.entry.title}</h2>
    {#if chapter.form === "compare" && card.entry.inSource}
      <p class="story-eyebrow secondary">{toSourceLabel(source)}</p>
      <p class="secondary" dir="auto">{card.entry.inSource}</p>
      <p class="story-eyebrow secondary">{m.text_lore_on_screen()}</p>
    {/if}
    <p dir="auto">{card.entry.text}</p>
  {:else if card?.kind === "next"}
    <p class="story-eyebrow secondary">{m.text_lore_next()}</p>
    <h2 dir="auto">{card.chapter.title}</h2>
    <p dir="auto">
      {card.chapter.teaser ?? toEntriesLabel(card.chapter.entryCount)}
    </p>
    <Button
      label={m.button_text_lore_keep_going()}
      style="outline"
      color="default"
      text="none"
      onclick={() => onNextChapter(card.chapter.key)}
    >
      {m.button_text_lore_keep_going()}
    </Button>
  {:else}
    <p class="story-eyebrow secondary">{m.text_lore_the_end()}</p>
    <h2>{m.header_lore_last_one()}</h2>
    <p>{m.text_lore_all_in_list()}</p>
    <Button
      label={m.button_text_lore_back_to_list()}
      style="outline"
      color="default"
      text="none"
      onclick={onAllChapters}
    >
      {m.button_text_lore_back_to_list()}
    </Button>
  {/if}
  {#snippet footer()}
    <div class="story-footer">
      <span class="story-arrow">
        <ActionButton
          label={m.button_label_lore_previous_card()}
          style="ghost"
          disabled={index === 0}
          onclick={() => step(-1)}
        >
          <CaretLeftIcon />
        </ActionButton>
      </span>
      <span class="small story-counter">
        {m.text_lore_card_position({
          current: index + 1,
          total: cards.length,
        })}
      </span>
      <span class="story-arrow">
        <ActionButton
          label={m.button_label_lore_next_card()}
          style="ghost"
          onclick={() => step(1)}
        >
          <CaretRightIcon />
        </ActionButton>
      </span>
    </div>
  {/snippet}
</LoreStoryDialog>

<style>
  .story-cover {
    position: absolute;
    inset: 0;

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: var(--lore-cover-position) 30%;
    }
  }

  .story-art {
    position: absolute;
    inset: 0;

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--shade-940) 70%, transparent),
        color-mix(in srgb, var(--shade-940) 25%, transparent) 22%,
        color-mix(in srgb, var(--shade-940) 60%, transparent) 50%,
        color-mix(in srgb, var(--shade-940) 90%, transparent) 72%,
        var(--shade-940) 94%
      );
    }
  }

  .story-eyebrow {
    --story-text-size: var(--font-size-text);

    margin-block-end: calc(-1 * var(--ni-8));
  }

  .story-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
  }

  .story-counter {
    font-variant-numeric: tabular-nums;
    color: var(--shade-300);
  }

  .story-arrow {
    :global(.trakt-action-button) {
      --button-size: var(--ni-44);
      min-width: var(--ni-44);
      min-height: var(--ni-44);
    }

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    :global(.trakt-action-button[disabled]) {
      opacity: 0.35;
    }

    &:dir(rtl) :global(svg) {
      transform: scaleX(-1);
    }
  }
</style>
