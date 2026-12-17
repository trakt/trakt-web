<script lang="ts">
  import { getYirVoice } from "../voice/getYirVoice";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { getLocale } from "$lib/features/i18n";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirHotTakes } from "./YirHotTakes";
  import YirScene from "./YirScene.svelte";

  const MAX_RATING = 10;

  const {
    id,
    index,
    takes,
  }: {
    id: string;
    index: number;
    takes: YirHotTakes;
  } = $props();

  const voice = getYirVoice();

  const locale = getLocale();
  const stars = (value: number) => toUserRating(value, locale);
  const place = (value: number) => (value / MAX_RATING) * 100;
  const signed = (diff: number) =>
    `${diff > 0 ? "+" : "−"}${stars(Math.abs(diff))}`;

  const lead = $derived.by(() => {
    const points = stars(Math.abs(takes.averageDiff));
    const isHotter = takes.averageDiff >= 0;
    if (voice.isMe) {
      return isHotter
        ? m.yir_2026_hot_takes_lead_hotter({ points })
        : m.yir_2026_hot_takes_lead_cooler({ points });
    }

    const name = voice.name;
    return isHotter
      ? m.yir_2026_hot_takes_lead_hotter_visitor({ name, points })
      : m.yir_2026_hot_takes_lead_cooler_visitor({ name, points });
  });

  const rowLabel = (yours: number, trakt: number) => {
    const params = { yours: stars(yours), trakt: stars(trakt) };
    return voice.isMe
      ? m.yir_2026_hot_takes_row(params)
      : m.yir_2026_hot_takes_row_visitor({ ...params, name: voice.name });
  };
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_hot_takes_kicker()}
  title={voice.isMe
    ? m.yir_2026_hot_takes_title()
    : m.yir_2026_hot_takes_title_visitor()}
  {lead}
>
  {#snippet children(isInView)}
    <ol class="yir-takes" class:is-active={isInView}>
      {#each takes.hot as take, position (take.entry.key)}
        <li
          data-reveal
          style:--d="calc(var(--yir-beat) * {position} * 0.8)"
          style:--yours={place(take.yours)}
          style:--trakt={place(take.trakt)}
        >
          <div class="yir-take-poster">
            <CrossOriginImage src={take.entry.poster.url.medium} alt="" />
          </div>

          <div class="yir-take-body">
            <div class="yir-take-head">
              <Link
                href={UrlBuilder.media(take.entry.type, take.entry.slug)}
                color="inherit"
              >
                <span data-hover-line class="yir-take-title">
                  {take.entry.title}
                </span>
              </Link>
              <span class="yir-take-diff">{signed(take.diff)}</span>
            </div>

            <div
              class="yir-take-meter"
              role="img"
              aria-label={rowLabel(take.yours, take.trakt)}
            >
              <span class="yir-take-track"><i></i></span>
              <span class="yir-take-value is-trakt">
                {m.yir_2026_hot_takes_trakt()}
                <b>{stars(take.trakt)}<StarIcon fill="full" /></b>
              </span>
              <span class="yir-take-value is-you">
                {voice.isMe ? m.yir_2026_hot_takes_you() : voice.name}
                <b>{stars(take.yours)}<StarIcon fill="full" /></b>
              </span>
            </div>
          </div>
        </li>
      {/each}
    </ol>
  {/snippet}
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-takes {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      display: grid;
      grid-template-columns: var(--ni-72) minmax(0, 1fr);
      align-items: center;
      position: relative;
      gap: var(--ni-24);

      &:not(:last-child) {
        padding-bottom: var(--ni-32);
      }

      &:not(:last-child)::after {
        @include fading-divider(var(--ni-2), var(--color-yir-text-primary));

        inset-block: auto 0;
      }

      @include for-tablet-lg {
        grid-template-columns: var(--ni-104) minmax(0, 1fr);
      }
    }
  }

  .yir-take-poster {
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-take-body {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    min-width: 0;
  }

  .yir-take-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--ni-16);
  }

  .yir-take-title {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-20), 2.6vw, var(--ni-32));
    line-height: 1.1;
    overflow-wrap: break-word;
  }

  .yir-take-diff {
    flex: none;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-28), 4vw, var(--ni-56));
    line-height: 1;
    color: var(--color-yir-accent);
    font-variant-numeric: tabular-nums;
  }

  .yir-take-meter {
    position: relative;
    display: flex;
    justify-content: space-between;
    padding-top: var(--ni-20);
  }

  .yir-take-track {
    position: absolute;
    inset-inline: 0;
    top: 0;
    height: var(--ni-4);
    border-radius: var(--border-radius-xxl);
    background: var(--color-yir-separator);

    i {
      position: absolute;
      inset-block: 0;
      inset-inline-start: calc(var(--trakt) * 1%);
      inset-inline-end: calc((100 - var(--yours)) * 1%);
      border-radius: inherit;
      background: var(--color-yir-accent);
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform calc(var(--yir-beat) * 6) var(--yir-ease)
        var(--d, 0s);

      :global([dir="rtl"]) & {
        transform-origin: right center;
      }
    }
  }

  .yir-takes.is-active .yir-take-track i {
    transform: scaleX(1);
  }

  .yir-take-value {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);

    b {
      font-family: var(--yir-font-display);
      font-size: var(--font-size-title);
      letter-spacing: normal;
      color: var(--color-yir-text-secondary);

      :global(svg) {
        width: 0.8em;
        height: 0.8em;
        margin-inline-end: var(--ni-4);
        vertical-align: -0.05em;
      }
    }

    &.is-you b {
      color: var(--color-yir-accent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-take-track i {
      transition: none;
    }
  }
</style>
