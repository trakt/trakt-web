<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import type { YirGuessOptions } from "../extended/pickYirGuessOptions";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    guess,
  }: {
    id: string;
    index: number;
    guess: YirGuessOptions;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.YirGuess);

  const answer = $derived(
    guess.options.find(({ entry }) => entry.key === guess.answerKey),
  );

  let pickedKey = $state<string | null>(null);

  const isRight = $derived(
    pickedKey !== null && pickedKey === guess.answerKey,
  );

  const isFlipped = (key: string) =>
    pickedKey !== null && (key === pickedKey || key === guess.answerKey);

  function pick(key: string) {
    if (pickedKey !== null) return;

    pickedKey = key;
    track({ result: key === guess.answerKey ? "correct" : "wrong" });
  }
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_scene_guess_kicker()}
  title={m.yir_2026_scene_guess_title()}
  lead={m.yir_2026_scene_guess_lead()}
>
  <ul
    class="yir-guess-options"
    aria-label={m.yir_2026_scene_guess_group_label()}
  >
    {#each guess.options as { entry, plays, minutes }, position (entry.key)}
      {@const flipped = isFlipped(entry.key)}
      {@const meta = m.yir_2026_scene_top_meta({
        duration: toHumanDuration({ minutes }, languageTag()),
        plays: `${formatNumber(plays)} ${toPluralMessage(plays, m.yir_unit_play, m.yir_unit_plays)}`,
      })}
      <li data-reveal style:--d="calc(var(--yir-beat) * {position} * 0.8 + var(--yir-beat) * 2)">
        <button
          type="button"
          class="yir-guess-card"
          class:is-flipped={flipped}
          class:is-answer={entry.key === guess.answerKey}
          class:is-dimmed={pickedKey !== null && !flipped}
          aria-pressed={entry.key === pickedKey}
          aria-disabled={pickedKey !== null || undefined}
          aria-label={flipped
            ? `${entry.title}, ${meta}`
            : entry.title}
          onclick={() => pick(entry.key)}
        >
          <span class="yir-guess-flip">
            <span class="yir-guess-face is-front">
              <CrossOriginImage src={entry.poster.url.medium} alt="" />
            </span>
            <span class="yir-guess-face is-back">
              <span class="yir-guess-title">{entry.title}</span>
              <span class="yir-guess-plays">{meta}</span>
            </span>
          </span>
        </button>
      </li>
    {/each}
  </ul>

  <p class="yir-guess-status" role="status" data-reveal style:--d="calc(var(--yir-beat) * 4)">
    {#if pickedKey !== null && answer}
      {isRight
        ? m.yir_2026_scene_guess_right({ title: answer.entry.title })
        : m.yir_2026_scene_guess_wrong({ title: answer.entry.title })}
    {/if}
  </p>
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-guess-options {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ni-16);
    max-width: var(--ni-640);
    margin: 0;
    padding: 0;
    list-style: none;

    @include for-tablet-lg {
      gap: var(--ni-24);
    }
  }

  .yir-guess-card {
    all: unset;
    display: block;
    width: 100%;
    perspective: 1000px;
    cursor: pointer;
    border-radius: var(--border-radius-m);
    transition: opacity var(--yir-t-reveal) ease;

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-accent);
      outline-offset: var(--ni-4);
    }

    &[aria-disabled="true"] {
      cursor: default;
    }

    &.is-dimmed {
      opacity: 0.35;
    }
  }

  .yir-guess-flip {
    position: relative;
    display: block;
    aspect-ratio: 2 / 3;
    transform-style: preserve-3d;
    transition: transform calc(var(--yir-beat) * 6) var(--yir-ease);

    .is-flipped & {
      transform: rotateY(180deg);
    }
  }

  .yir-guess-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: var(--ni-8);
    box-sizing: border-box;
    border-radius: var(--border-radius-m);
    overflow: hidden;
    backface-visibility: hidden;

    &.is-front {
      background: var(--color-yir-surface-chip);

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    &.is-back {
      transform: rotateY(180deg);
      padding: var(--ni-12);
      background: var(--color-yir-surface);
      outline: var(--ni-2) solid var(--color-yir-accent);
      outline-offset: calc(-1 * var(--ni-2));
      color: var(--color-yir-text-primary);

      .is-answer & {
        background: var(--color-yir-accent);
        outline: 0;
        color: var(--color-yir-background);
      }
    }
  }

  .yir-guess-title {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-16), 4cqi, var(--ni-32));
    line-height: 1;
    overflow-wrap: anywhere;
  }

  .yir-guess-plays {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .yir-guess-status {
    min-height: 1.5em;
    margin: 0;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-accent);
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-guess-flip,
    .yir-guess-card {
      transition: none;
    }
  }
</style>
