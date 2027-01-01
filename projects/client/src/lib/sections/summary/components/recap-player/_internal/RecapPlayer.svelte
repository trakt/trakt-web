<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import PauseIcon from "$lib/components/icons/PauseIcon.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import LoreStoryDialog from "../../_internal/LoreStoryDialog.svelte";
  import RecapPlayerEnding from "./RecapPlayerEnding.svelte";
  import RecapPlayerLogo from "./RecapPlayerLogo.svelte";
  import RecapPlayerPicture from "./RecapPlayerPicture.svelte";
  import RecapPlayerProgress from "./RecapPlayerProgress.svelte";
  import type { RecapPlayerProps } from "./RecapPlayerProps.ts";
  import { toRecapBars } from "./toRecapBars.ts";
  import { toRecapCards } from "./toRecapCards.ts";
  import { toRecapEnding } from "./toRecapEnding.ts";

  const { show, seasons, recaps, startKey, storyOffer, onComplete, onClose }:
    RecapPlayerProps = $props();

  const cards = $derived(toRecapCards(recaps));
  const bars = $derived(toRecapBars(cards));
  const lastSeason = $derived(recaps.at(-1)?.season ?? 1);
  const scope = $derived(
    recaps.length > 1
      ? m.text_recap_scope_seasons({ number: lastSeason })
      : seasonLabel(lastSeason),
  );

  const toStart = () =>
    Math.max(0, cards.findIndex(({ key }) => key === startKey));

  let position = $state(toStart());
  let previous = $state<number>();
  let pauseChoice = $state<boolean>();
  let isHolding = $state(false);
  let isHidden = $state(false);
  let hasCompleted = false;

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const isPaused = $derived(pauseChoice ?? $isReducedMotion);

  const isEnding = $derived(position >= cards.length);
  const card = $derived(cards.at(position));
  const cover = $derived(show.cover.url.medium);
  const isRunning = $derived(
    !isPaused && !isHolding && !isHidden && !isEnding,
  );
  const pictures = $derived([
    ...cards.map((item) => ({
      key: item.key,
      kind: item.kind,
      still: item.still,
      seconds: item.seconds,
      portraits:
        item.kind === "standing"
          ? item.standing.portraits
          : [],
    })),
    {
      key: "recap-ending",
      kind: "title" as const,
      still: null,
      seconds: 20,
      portraits: [],
    },
  ]);

  const subtitle = $derived.by(() => {
    if (!card || card.kind === "title") return "";

    return seasonLabel(card.season);
  });

  const isSameShot = $derived.by(() => {
    const from = previous === undefined ? null : pictures.at(previous)?.still;

    return from != null && from.url === pictures.at(position)?.still?.url;
  });

  const goTo = (next: number) => {
    previous = position;
    position = Math.min(Math.max(0, next), cards.length);

    if (isEnding && !hasCompleted) {
      hasCompleted = true;
      onComplete();
    }
  };
  const step = (delta: number) => goTo(position + delta);
  const togglePause = () => (pauseChoice = !isPaused);
  const replay = () => goTo(0);
</script>

<svelte:document
  onvisibilitychange={() => (isHidden = document.visibilityState === "hidden")}
/>

<LoreStoryDialog
  isWide
  label={m.header_season_recap({ title: show.title })}
  title={card?.kind === "title" ? "" : show.title}
  {subtitle}
  cardKey={card?.key ?? "recap-ending"}
  canStep={(delta) => position + delta >= 0 && position + delta <= cards.length}
  onStep={step}
  onHold={(isHeld) => (isHolding = isHeld)}
  onTogglePause={togglePause}
  {onClose}
>
  {#snippet art()}
    <div class="recap-pictures" class:is-same-shot={isSameShot}>
      {#each pictures as { key, kind, still, portraits, seconds }, index (key)}
        {#if Math.abs(index - position) <= 1}
          <RecapPlayerPicture
            {still}
            {portraits}
            {cover}
            {seconds}
            move={index}
            isActive={index === position}
            isRunning={index === position && (isRunning || (isEnding && !$isReducedMotion))}
            isFrozen={kind === "standing"}
            isDimmed={still === null && portraits.length === 0}
          />
        {/if}
      {/each}
    </div>
  {/snippet}
  {#snippet progress()}
    <RecapPlayerProgress
      {bars}
      {position}
      timer={{
        seconds: card?.seconds ?? 0,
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

  {#if card?.kind === "title"}
    <div class="recap-title">
      <p class="title-lead">{m.text_recap_previously_on()}</p>
      <RecapPlayerLogo {show} />
      <p class="title-scope">{scope}</p>
    </div>
  {:else if card?.kind === "moment"}
    {#if card.opensSeason}
      <h2>{seasonLabel(card.season)}</h2>
    {/if}
    {#if card.moment.episode}
      <p class="recap-eyebrow" dir="auto">
        {m.text_recap_episode({ number: card.moment.episode.number })} · {card.moment.episode.title}
      </p>
    {/if}
    <p class="recap-text" dir="auto">{card.moment.text}</p>
  {:else if card?.kind === "standing"}
    {#if card.opensPart}
      <h2>{m.header_recap_where_things_stand()}</h2>
    {:else}
      <p class="recap-eyebrow">{m.header_recap_where_things_stand()}</p>
    {/if}
    <p class="recap-text" dir="auto">
      {#if card.standing.about}
        <span class="standing-about">{card.standing.about}</span>
      {/if}
      <span class="standing-text" class:is-rest={card.standing.about}>{card.standing.text}</span>
    </p>
  {:else}
    <RecapPlayerEnding
      {show}
      ending={toRecapEnding({
        status: show.status,
        seasons,
        season: lastSeason,
        now: new Date(),
      })}
      {storyOffer}
      onReplay={replay}
    />
  {/if}
</LoreStoryDialog>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .recap-pictures {
    position: absolute;
    inset: 0;
    container-type: size;

    /* A cut dips to dark between two shots. The same shot only changes tone. */
    --leave-duration: var(--transition-increment);
    --leave-delay: 0s;
    --enter-duration: calc(var(--transition-increment) * 3);
    --enter-delay: var(--transition-increment);

    &.is-same-shot {
      --leave-duration: 0s;
      --leave-delay: calc(var(--transition-increment) * 4);
      --enter-duration: calc(var(--transition-increment) * 4);
      --enter-delay: 0s;
    }

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 2;
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--shade-940) 70%, transparent),
        transparent 22%,
        transparent 45%,
        color-mix(in srgb, var(--shade-940) 78%, transparent) 72%,
        color-mix(in srgb, var(--shade-940) 94%, transparent)
      );
    }
  }

  .recap-text {
    --story-text-size: min(var(--ni-22), 7.5vw);
    --story-line-height: 1.38;

    font-weight: 500;
    text-shadow:
      0 0 var(--ni-4) color-mix(in srgb, var(--shade-940) 60%, transparent),
      0 0 var(--ni-16) var(--shade-940);

    @include for-desktop {
      --story-text-size: var(--ni-28);
      --story-line-height: 1.34;
    }
  }

  .recap-title {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    pointer-events: none;
    transition: opacity calc(var(--transition-increment) * 4) ease-out;

    &:has(:global(img:not(.is-loaded))) {
      opacity: 0;
    }
  }

  .recap-eyebrow {
    --story-text-size: var(--font-size-text);

    color: color-mix(in srgb, var(--shade-10) 82%, transparent);
    text-shadow:
      0 0 var(--ni-4) var(--shade-940),
      0 0 var(--ni-16) var(--shade-940);
  }

  .standing-about,
  .standing-text {
    font-size: inherit;
    line-height: inherit;
  }

  .standing-about {
    font-weight: 700;
  }

  .standing-text.is-rest {
    color: color-mix(in srgb, var(--shade-10) 78%, transparent);
  }

  .title-scope {
    --story-text-size: var(--ni-18);

    color: color-mix(in srgb, var(--shade-10) 82%, transparent);
  }
</style>
