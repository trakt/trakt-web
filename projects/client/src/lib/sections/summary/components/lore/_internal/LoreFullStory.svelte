<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import PauseIcon from "$lib/components/icons/PauseIcon.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { untrack } from "svelte";
  import { isLoreOpen } from "./isLoreOpen.ts";
  import LoreFullStoryEnding from "./LoreFullStoryEnding.svelte";
  import LoreFullStoryPicture from "./LoreFullStoryPicture.svelte";
  import type { LoreFullStoryProps } from "./LoreFullStoryProps.ts";
  import LoreStoryDialog from "../../_internal/LoreStoryDialog.svelte";
  import LoreStoryProgress from "./LoreStoryProgress.svelte";
  import { toReadingSeconds } from "../../_internal/toReadingSeconds.ts";
  import { toStoryScenes } from "./toStoryScenes.ts";

  const {
    story,
    chapters,
    media,
    watch,
    isVip,
    start,
    onReveal,
    onReadMore,
    onComplete,
    onClose,
  }: LoreFullStoryProps = $props();

  let isRevealed = $state(untrack(() => start?.isRevealed ?? false));
  let position = $state(untrack(() => start?.position ?? 0));
  let pauseChoice = $state<boolean>();
  let isHolding = $state(false);
  let isHidden = $state(false);
  let hasCompleted = false;

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const isPaused = $derived(pauseChoice ?? $isReducedMotion);

  const firstClosed = $derived(
    isRevealed
      ? -1
      : story.cards.findIndex((card) => !isLoreOpen(card, watch)),
  );
  const shown = $derived(
    firstClosed === -1 ? story.cards : story.cards.slice(0, firstClosed),
  );
  const ending = $derived.by(() => {
    if (shown.length < story.cards.length) return "spoiler";

    return !isVip && story.cards.length < story.cardCount ? "vip" : "end";
  });

  const isEnding = $derived(position >= shown.length);
  const card = $derived(shown.at(position));
  const cover = $derived(media.cover.url.medium);
  const scenes = $derived(toStoryScenes(shown, cover));
  const pictures = $derived(
    scenes.filter((scene, index) => scene.key !== scenes.at(index - 1)?.key ||
      index === 0),
  );
  const activePicture = $derived(
    pictures.findIndex(
      ({ key }) => key === scenes.at(Math.min(position, scenes.length - 1))?.key,
    ),
  );

  const canReadMore = $derived(
    story.cards.some(({ chapterKey }) => chapterKey !== null),
  );
  const chapter = $derived(
    chapters.find(
      (item) =>
        item.key === card?.chapterKey &&
        (isRevealed || isLoreOpen(item, watch)),
    ),
  );

  const isRunning = $derived(
    !isPaused && !isHolding && !isHidden && !isEnding,
  );

  const part = $derived.by(() => {
    if (!card) return "";
    if (card.reveals === "nothing") return m.button_text_before_you_watch();

    return card.season === null
      ? m.text_lore_after_you_watch()
      : m.text_season_number({ number: card.season });
  });
  const hasGeneratedArt = $derived(
    !isEnding && pictures.at(activePicture)?.isGenerated,
  );

  const segments = $derived(
    shown.map(({ key, reveals, season }, index) => {
      const previous = shown[index - 1];

      return {
        key,
        isPartStart: previous !== undefined &&
          (previous.reveals !== reveals || previous.season !== season),
      };
    }),
  );

  function step(delta: number) {
    const target = Math.max(0, position + delta);
    if (target > shown.length) return;

    position = target;

    if (target === shown.length && ending === "end" && !hasCompleted) {
      hasCompleted = true;
      onComplete();
    }
  }

  function reveal() {
    isRevealed = true;
    onReveal();
  }

  const togglePause = () => (pauseChoice = !isPaused);
</script>

<svelte:document
  onvisibilitychange={() => (isHidden = document.visibilityState === "hidden")}
/>

{#snippet footer()}
  <div class="story-read-more">
    {#if chapter}
      <Button
        label={`${m.button_label_read_more()}: ${chapter.title}`}
        style="outline"
        color="default"
        text="none"
        onclick={() => onReadMore(chapter, { position, isRevealed })}
      >
        {m.button_label_read_more()}
        {#snippet icon()}<CaretRightIcon />{/snippet}
      </Button>
    {/if}
  </div>
{/snippet}

<LoreStoryDialog
  label={m.label_lore_story({ title: media.title })}
  title={media.title}
  subtitle={[part, hasGeneratedArt ? m.text_lore_generated_art() : ""]
    .filter(Boolean)
    .join(" · ")}
  cardKey={isEnding ? `end-${shown.length}` : card?.key}
  canStep={(delta) => position + delta >= 0 && position + delta <= shown.length}
  onStep={step}
  onHold={(isHeld) => (isHolding = isHeld)}
  onTogglePause={togglePause}
  {onClose}
  footer={canReadMore ? footer : undefined}
>
  {#snippet art()}
    <div class="story-pictures">
      {#each pictures as scene, index (scene.key)}
        {#if Math.abs(index - activePicture) <= 1}
          <LoreFullStoryPicture
            {scene}
            {cover}
            move={index}
            isActive={index === activePicture}
            {isRunning}
            isDimmed={isEnding}
          />
        {/if}
      {/each}
    </div>
  {/snippet}
  {#snippet progress()}
    <LoreStoryProgress
      {segments}
      {position}
      timer={{
        seconds: toReadingSeconds(card?.text ?? ""),
        isRunning,
        onEnd: () => step(1),
      }}
    />
  {/snippet}
  {#snippet controls()}
    {#if !isEnding}
      <ActionButton
        label={isPaused
          ? m.button_label_lore_play()
          : m.button_label_lore_pause()}
        style="ghost"
        onclick={togglePause}
      >
        {#if isPaused}<PlayArrowIcon />{:else}<PauseIcon />{/if}
      </ActionButton>
    {/if}
  {/snippet}
  {#if card}
    <p class="story-text" dir="auto">{card.text}</p>
  {:else}
    <LoreFullStoryEnding
      kind={ending}
      {media}
      hasStarted={shown.some(({ reveals }) => reveals === "story")}
      lockedCount={story.cardCount - shown.length}
      onReveal={reveal}
      onReplay={() => (position = 0)}
      {onClose}
    />
  {/if}
</LoreStoryDialog>

<style>
  .story-pictures::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--shade-940) 72%, transparent),
      transparent 20%,
      transparent 46%,
      color-mix(in srgb, var(--shade-940) 82%, transparent) 72%,
      color-mix(in srgb, var(--shade-940) 94%, transparent)
    );
  }

  .story-read-more {
    display: flex;
    min-height: var(--ni-48);
    padding-inline: var(--ni-8);

    &:dir(rtl) :global(svg) {
      transform: scaleX(-1);
    }
  }

  .story-text {
    --story-text-size: min(var(--ni-22), 7.5vw);
    --story-line-height: 1.38;

    min-height: calc(6 * 1.38em);
    text-shadow: 0 0 var(--ni-12) var(--shade-940);
    font-weight: 500;
  }
</style>
