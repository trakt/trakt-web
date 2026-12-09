<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CardActionBar from "$lib/components/card/CardActionBar.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import LandscapeCard from "$lib/components/media/card/LandscapeCard.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { UpcomingEpisodeEntry } from "$lib/requests/queries/calendars/upcomingEpisodesQuery";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { calendarPeekSubtitle } from "./_internal/calendarPeekSubtitle";
  import { toPeekStack } from "./_internal/toPeekStack";
  import { useCalendarPeekDismissal } from "./_internal/useCalendarPeekDismissal";
  import type { Cta } from "./models/Cta";

  const {
    cta,
    entries,
  }: {
    cta: Extract<Cta, { type: "upcoming" }>;
    entries: ReadonlyArray<MediaEntry | UpcomingEpisodeEntry>;
  } = $props();

  const SLOTS = ["lead", "start", "end"] as const;

  const { isDismissed, dismiss } = useCalendarPeekDismissal();
  const { track } = useTrack(AnalyticsEvent.Cta);

  const deck = $derived(toPeekStack(entries));

  const openCalendar = () => track({ type: cta.type });
</script>

{#if !$isDismissed}
  <div class="trakt-calendar-peek-stack">
    <LandscapeCard>
      <CardActionBar variant="standalone">
        {#snippet actions()}
          <div class="peek-dismiss">
            <ActionButton
              label={m.button_label_dismiss()}
              onclick={dismiss}
              style="ghost"
              size="small"
            >
              <CloseIcon />
            </ActionButton>
          </div>
        {/snippet}
      </CardActionBar>

      <Link
        focusable={false}
        href={UrlBuilder.calendar()}
        onclick={openCalendar}
      >
        <div class="peek-cover">
          <div class="peek-deck">
            {#each deck.cards as card, index (card.key)}
              <div class="peek-card" data-slot={SLOTS[index]}>
                <CrossOriginImage src={card.src} alt="" />
              </div>
            {/each}
          </div>

          {#if deck.remaining > 0}
            <div class="peek-tag">
              <StemTag
                text={m.tag_text_cta_peek_more({ count: deck.remaining })}
              />
            </div>
          {/if}
        </div>
      </Link>

      <CardFooter>
        <Link href={UrlBuilder.calendar()} onclick={openCalendar}>
          <p class="trakt-card-title peek-title">
            <span class="ellipsis">{m.header_cta_peek_timeline()}</span>
            <CaretRightIcon />
          </p>
        </Link>
        <p class="trakt-card-subtitle ellipsis">
          {calendarPeekSubtitle(cta.mediaType)}
        </p>
      </CardFooter>
    </LandscapeCard>
  </div>
{/if}

<style lang="scss">
  .trakt-calendar-peek-stack {
    --peek-motion: calc(3 * var(--transition-increment))
      cubic-bezier(0.34, 1.3, 0.5, 1);

    color: var(--color-text-primary);
  }

  .peek-cover {
    position: relative;
    isolation: isolate;
    overflow: hidden;

    width: var(--width-landscape-card);
    height: var(--height-landscape-card-cover);

    border-radius: var(--border-radius-m);
    background: radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--purple-500) 22%, var(--color-card-background)),
      var(--color-card-background) 70%
    );
    box-shadow: var(--shadow-base);

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      padding: var(--border-thickness-xxs);
      pointer-events: none;

      border-radius: inherit;
      background: var(--background-cta-glass-edge);
      mask:
        linear-gradient(black 0 0) content-box,
        linear-gradient(black 0 0);
      mask-composite: exclude;
    }
  }

  .peek-deck {
    position: absolute;
    inset: 0;

    display: grid;
    place-items: center;
    padding-block-end: var(--ni-14);
  }

  .peek-card {
    grid-area: 1 / 1;

    width: 46%;
    aspect-ratio: 16 / 9;
    overflow: hidden;

    border-radius: var(--border-radius-s);
    box-shadow: var(--shadow-floating);

    transform: var(--peek-rest);
    transition: transform var(--peek-motion);

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &[data-slot="lead"] {
      --peek-rest: none;
      --peek-spread: translateY(-5%) scale(0.96);

      z-index: 1;
    }

    &[data-slot="start"] {
      --peek-rest: translate(calc(var(--rtl-sign) * -20%), 11%)
        rotate(calc(var(--rtl-sign) * -7deg)) scale(0.92);
      --peek-spread: translate(calc(var(--rtl-sign) * -44%), 8%)
        rotate(calc(var(--rtl-sign) * -7deg)) scale(0.88);
    }

    &[data-slot="end"] {
      --peek-rest: translate(calc(var(--rtl-sign) * 20%), 11%)
        rotate(calc(var(--rtl-sign) * 7deg)) scale(0.92);
      --peek-spread: translate(calc(var(--rtl-sign) * 44%), 8%)
        rotate(calc(var(--rtl-sign) * 7deg)) scale(0.88);
    }
  }

  .trakt-calendar-peek-stack:is(:hover, :focus-within) .peek-card {
    transform: var(--peek-spread);
  }

  .peek-dismiss {
    position: absolute;
    inset-block-start: var(--ni-2);
    inset-inline-end: var(--ni-2);
  }

  .peek-tag {
    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);

    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;

    padding: var(--ni-8);

    :global(.trakt-tag) {
      height: var(--ni-20);
      box-sizing: border-box;
    }
  }

  .peek-title {
    display: flex;
    align-items: center;
    gap: var(--gap-xxs);

    .ellipsis {
      min-width: 0;
    }

    :global(svg) {
      flex: none;
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }
</style>
