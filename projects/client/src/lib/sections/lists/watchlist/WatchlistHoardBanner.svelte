<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import { FOR_YOU_SORT_OPTION } from "$lib/sections/lists/user/constants/FOR_YOU_SORT_OPTION.ts";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import BannerContainer from "$lib/sections/banner/_internal/BannerContainer.svelte";
  import CollapseIcon from "$lib/components/lists/section-list/CollapseIcon.svelte";
  import { FilterKey } from "$lib/features/filters/models/Filter.ts";
  import GlobalParameterSetter from "$lib/features/parameters/GlobalParameterSetter.svelte";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration.ts";
  import { toListRuntime } from "$lib/utils/formatting/date/toListRuntime.ts";
  import { HOARD_QUIPS } from "./_internal/HOARD_QUIPS.ts";
  import { MINUTES_PER_NIGHT } from "./_internal/MINUTES_PER_NIGHT.ts";
  import { toHoardFinishDate } from "./_internal/toHoardFinishDate.ts";
  import { type HoardTier, toHoardTier } from "./_internal/toHoardTier.ts";
  import { toHoardTrack } from "./_internal/toHoardTrack.ts";
  import { useHoardCollapsed } from "./_internal/useHoardCollapsed.ts";

  const {
    minutes,
    itemCount,
    pace,
    shortestFirstUrl,
    cleanUpUrl,
    forYouUrl,
  }: {
    minutes: number;
    itemCount: number;
    pace: number | null;
    shortestFirstUrl: string;
    cleanUpUrl?: string;
    forYouUrl?: string;
  } = $props();

  const { track: trackSort } = useTrack(AnalyticsEvent.ListSort);
  const { track: trackCleanup } = useTrack(AnalyticsEvent.WatchlistCleanup);

  const TIER_NAMES: Record<HoardTier, string> = {
    cozy: "Cozy",
    binger: "Binger",
    marathoner: "Marathoner",
    sabbatical: "Sabbatical",
    legendary: "Legendary hoarder",
  };

  const now = new Date();
  const minutesPerNight = $derived(pace ?? MINUTES_PER_NIGHT);

  const tier = $derived(toHoardTier({ minutes, itemCount, minutesPerNight }));
  const pick = Math.random();
  const quip = $derived.by(() => {
    const quips = HOARD_QUIPS[tier];
    return quips[Math.floor(pick * quips.length)]?.() ?? "";
  });

  const locale = $derived(languageTag());
  const runtime = $derived(toListRuntime(minutes, locale));

  const finishDate = $derived(
    new Intl.DateTimeFormat(getIntlLocale(locale), {
      month: "short",
      year: "numeric",
    }).format(toHoardFinishDate({ minutes, minutesPerNight, now })),
  );

  const doneLabel = $derived(
    pace == null
      ? m.text_hoard_done_default({ date: finishDate })
      : m.text_hoard_done_pace({
          date: finishDate,
          pace: toHumanDuration({ minutes: pace }, locale),
        }),
  );

  const track = $derived(
    toHoardTrack({ tier, minutes, minutesPerNight, now }),
  );
  const NEXT_TIER: Record<Exclude<HoardTier, "legendary">, HoardTier> = {
    cozy: "binger",
    binger: "marathoner",
    marathoner: "sabbatical",
    sabbatical: "legendary",
  };

  const endLabel = $derived(
    tier === "legendary"
      ? new Intl.DateTimeFormat(getIntlLocale(locale), {
          year: "numeric",
        }).format(track.end)
      : TIER_NAMES[NEXT_TIER[tier]],
  );

  const { collapsed, toggle } = useHoardCollapsed();
  const canExpand = $derived(tier !== "cozy");
  const isMobile = useMedia(WellKnownMediaQuery.mobile);
  const isCollapsed = $derived($collapsed ?? $isMobile);
  const isCondensed = $derived(!canExpand || isCollapsed);
</script>

{#if minutes > 0}
  <BannerContainer variant="fluid">
    <section
      class="trakt-watchlist-hoard"
      class:is-condensed={isCondensed}
      data-tier={tier}
      style:--hoard-progress={track.progress}
    >
      {#if isCondensed}
        <div class="hoard-row">
          <span class="hoard-tier">{TIER_NAMES[tier]}</span>
          <p class="hoard-runtime">
            {runtime}<small>{m.text_hoard_nonstop_label()}</small>
          </p>
          <div class="hoard-track" aria-hidden="true">
            <span class="hoard-track-fill"></span>
            <span class="hoard-track-dot"></span>
          </div>
          <p class="hoard-done secondary">{doneLabel}</p>
        </div>
      {:else}
      <div class="hoard-copy">
        <span class="hoard-tier">{TIER_NAMES[tier]}</span>
        <p class="hoard-runtime">
          {runtime}<small>{m.text_hoard_nonstop_label()}</small>
        </p>
        <p class="hoard-quip bold">{quip}</p>

        <div class="hoard-track" aria-hidden="true">
          <span class="hoard-track-fill"></span>
          <span class="hoard-track-dot"></span>
        </div>
        <div class="hoard-ticks secondary">
          <span>{m.text_hoard_track_today()}</span>
          <span class="hoard-done">{doneLabel}</span>
          <span>{endLabel}</span>
        </div>
      </div>
      {/if}

      {#if !isCondensed || forYouUrl || cleanUpUrl}
        <div class="hoard-actions">
          {#if forYouUrl}
            <Button
              size="small"
              color="purple"
              label={FOR_YOU_SORT_OPTION.label()}
              href={forYouUrl}
              replacestate
              onclick={() => trackSort({ sortBy: "for_you", sortHow: "desc" })}
            >
              {FOR_YOU_SORT_OPTION.text()}
            </Button>
          {:else if !isCondensed}
            <GlobalParameterSetter parameter={FilterKey.Status}>
              <Button
                size="small"
                color="purple"
                label={m.button_label_shortest_first()}
                href={shortestFirstUrl}
                replacestate
                onclick={() => trackSort({ sortBy: "runtime", sortHow: "asc" })}
              >
                {m.button_text_shortest_first()}
              </Button>
            </GlobalParameterSetter>
          {/if}

          {#if cleanUpUrl}
            <Button
              size="small"
              color="purple"
              variant="secondary"
              label={m.button_label_clean_up()}
              href={cleanUpUrl}
              replacestate
              onclick={() => trackCleanup({ action: "open" })}
            >
              {m.button_text_clean_up()}
            </Button>
          {/if}
        </div>
      {/if}

      {#if canExpand}
        <div class="hoard-toggle">
          <ActionButton
            onclick={() => toggle(isCollapsed)}
            label={isCollapsed
              ? m.button_label_expand_hoard()
              : m.button_label_collapse_hoard()}
            size="small"
            style="ghost"
          >
            <CollapseIcon state={isCollapsed ? "collapsed" : "expanded"} />
          </ActionButton>
        </div>
      {/if}
    </section>
  </BannerContainer>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watchlist-hoard {
    --hoard-accent: var(--blue-400);

    position: relative;
    overflow: hidden;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-m);

    width: 100%;
    box-sizing: border-box;

    padding: var(--gap-m) var(--gap-l);
    padding-inline-end: var(--ni-56);

    background: color-mix(
      in srgb,
      var(--color-card-background) 80%,
      transparent
    );
    border-radius: var(--border-radius-xl);
    box-shadow: var(--shadow-floating);

    &[data-tier="cozy"] {
      --hoard-accent: var(--green-400);
    }

    &[data-tier="marathoner"] {
      --hoard-accent: var(--yellow-400);
    }

    &[data-tier="sabbatical"] {
      --hoard-accent: var(--orange-400);
    }

    &[data-tier="legendary"] {
      --hoard-accent: var(--red-400);
    }

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;

      background: radial-gradient(
        70% 140% at 100% 0%,
        color-mix(in srgb, var(--hoard-accent) 16%, transparent),
        transparent 60%
      );
    }

    > * {
      position: relative;
    }

    @include for-mobile {
      flex-direction: column;
      align-items: stretch;
      padding: var(--gap-m);
      padding-inline-end: var(--ni-48);
    }
  }

  .hoard-copy {
    flex: 1 1 var(--ni-320);
    min-width: 0;

    @include for-mobile {
      flex: 0 0 auto;
    }

    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--gap-micro);
  }

  .hoard-tier {
    padding: var(--ni-2) var(--ni-8);

    border-radius: var(--border-radius-pill);
    background: var(--hoard-accent);
    color: var(--shade-940);

    font-size: var(--font-size-tag);
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .hoard-runtime {
    color: var(--hoard-accent);

    font-size: var(--ni-44);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.01em;

    small {
      margin-inline-start: var(--ni-6);

      color: var(--color-text-secondary);
      font-size: var(--font-size-text);
      font-weight: 600;
      letter-spacing: 0;
    }

    @include for-mobile {
      font-size: var(--ni-36);
    }
  }

  .hoard-quip {
    margin-top: var(--ni-4);
  }

  .hoard-track {
    position: relative;

    width: 100%;
    height: var(--ni-6);
    margin-top: var(--gap-xs);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-text-primary) 12%, transparent);
  }

  .hoard-track-fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    width: calc(var(--hoard-progress) * 100%);

    border-radius: var(--border-radius-pill);
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--hoard-accent) 45%, transparent),
      var(--hoard-accent)
    );
    transform-origin: left center;

    animation: hoard-fill 320ms ease-out both;

    &:dir(rtl) {
      transform-origin: right center;
    }
  }

  .hoard-track-dot {
    position: absolute;
    top: 50%;
    inset-inline-start: calc(var(--hoard-progress) * 100%);

    width: var(--ni-12);
    height: var(--ni-12);
    margin-block-start: calc(var(--ni-6) * -1);
    margin-inline-start: calc(var(--ni-6) * -1);

    border-radius: 50%;
    background: var(--hoard-accent);
    box-shadow: 0 0 0 var(--ni-4)
      color-mix(in srgb, var(--hoard-accent) 22%, transparent);

    animation: hoard-dot 480ms ease-out both;
  }

  @keyframes hoard-fill {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }

  @keyframes hoard-dot {
    0%,
    60% {
      opacity: 0;
      transform: scale(0.4);
    }
    80% {
      opacity: 1;
      transform: scale(1.5);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hoard-track-fill,
    .hoard-track-dot {
      animation: none;
    }
  }

  .hoard-ticks {
    display: flex;
    justify-content: space-between;
    gap: var(--gap-s);

    width: 100%;
    margin-top: var(--ni-4);

    font-size: var(--font-size-tag);
  }

  .hoard-done {
    text-align: center;
  }

  .hoard-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    @include for-mobile {
      :global(.trakt-button) {
        --button-height: var(--ni-44);
        flex: 1 1 0;
        min-width: 0;
        justify-content: center;
        box-sizing: border-box;
      }
    }
  }

  .hoard-toggle {
    position: absolute;
    top: var(--gap-xs);
    inset-inline-end: var(--gap-xs);
  }

  .trakt-watchlist-hoard.is-condensed {
    padding-block: var(--gap-s);

    @include for-mobile {
      padding: var(--gap-s) var(--gap-m);
      padding-inline-end: var(--ni-48);
    }

    .hoard-runtime {
      font-size: var(--font-size-title);
    }

    .hoard-toggle {
      top: 50%;
      transform: translateY(-50%);
    }
  }

  .hoard-row {
    flex: 1 1 auto;
    min-width: 0;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--gap-m);
    row-gap: var(--gap-xs);

    .hoard-track {
      flex: 1 1 var(--ni-120);
      width: auto;
      min-width: var(--ni-80);
      height: var(--ni-4);
      margin-top: 0;
    }

    .hoard-track-dot {
      width: var(--ni-10);
      height: var(--ni-10);
      margin-block-start: calc(var(--ni-10) / -2);
      margin-inline-start: calc(var(--ni-10) / -2);
    }

    .hoard-done {
      font-size: var(--font-size-tag);
      white-space: nowrap;
    }

    @include for-mobile {
      .hoard-track {
        order: 1;
        flex-basis: 100%;
      }

      .hoard-done {
        white-space: normal;
      }
    }
  }

</style>
