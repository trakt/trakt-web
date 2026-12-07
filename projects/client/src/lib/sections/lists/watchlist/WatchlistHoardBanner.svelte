<script lang="ts">
  import BroomIcon from "$lib/components/icons/BroomIcon.svelte";
  import BulletListIcon from "$lib/components/icons/BulletListIcon.svelte";
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import FingerprintIcon from "$lib/components/icons/FingerprintIcon.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import type { ToggleOption } from "$lib/components/toggles/ToggleOption.ts";
  import { FOR_YOU_SORT_OPTION } from "$lib/sections/lists/user/constants/FOR_YOU_SORT_OPTION.ts";
  import type { SortBy } from "$lib/sections/lists/user/models/SortBy.ts";
  import type { SortDirection } from "$lib/sections/lists/user/models/SortDirection.ts";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import BannerContainer from "$lib/sections/banner/_internal/BannerContainer.svelte";
  import { FilterKey } from "$lib/features/filters/models/Filter.ts";
  import GlobalParameterSetter from "$lib/features/parameters/GlobalParameterSetter.svelte";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration.ts";
  import { toListRuntime } from "$lib/utils/formatting/date/toListRuntime.ts";
  import { MINUTES_PER_NIGHT } from "./_internal/MINUTES_PER_NIGHT.ts";
  import { toHoardFinishDate } from "./_internal/toHoardFinishDate.ts";
  import { toHoardNights } from "./_internal/toHoardNights.ts";
  import type { HoardSortSegment } from "./_internal/HoardSortSegment.ts";
  import { toHoardSortSegment } from "./_internal/toHoardSortSegment.ts";
  import { type HoardTier, toHoardTier } from "./_internal/toHoardTier.ts";
  import type { HoardTimeToGo } from "./_internal/HoardTimeToGo.ts";
  import { toHoardTimeToGo } from "./_internal/toHoardTimeToGo.ts";
  import { toHoardTrack } from "./_internal/toHoardTrack.ts";

  const {
    minutes,
    itemCount,
    pace,
    sortBy,
    sortHow,
    allUrl,
    shortestFirstUrl,
    cleanUpUrl,
    forYouUrl,
  }: {
    minutes: number;
    itemCount: number;
    pace: number | null;
    sortBy?: SortBy;
    sortHow?: SortDirection;
    allUrl: string;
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

  const locale = $derived(languageTag());
  const runtime = $derived(toListRuntime(minutes, locale));

  const toGoText = (timeToGo: HoardTimeToGo) => {
    switch (timeToGo.unit) {
      case "days":
        return timeToGo.count === 1
          ? m.text_hoard_to_go_days_one()
          : m.text_hoard_to_go_days_other({ count: timeToGo.count });
      case "months":
        return m.text_hoard_to_go_months_other({ count: timeToGo.count });
      case "years":
        return timeToGo.months === 0
          ? m.text_hoard_to_go_years_other({ years: timeToGo.years })
          : m.text_hoard_to_go_years_months(timeToGo);
    }
  };

  const headline = $derived(
    pace == null
      ? runtime
      : toGoText(toHoardTimeToGo(toHoardNights(minutes, pace))),
  );
  const headlineLabel = $derived(
    pace == null ? m.text_hoard_nonstop_label() : m.text_hoard_to_go_label(),
  );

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

  const isMobile = useMedia(WellKnownMediaQuery.mobile);

  const allOption = $derived<ToggleOption<HoardSortSegment>>({
    value: "all",
    text: m.option_text_all,
    label: m.button_label_sort_default,
    icon: allIcon,
    href: allUrl,
  });

  const sortOptions = $derived<ToggleOption<HoardSortSegment>[]>(
    forYouUrl
      ? [
          allOption,
          {
            value: "for-you",
            text: FOR_YOU_SORT_OPTION.text,
            label: FOR_YOU_SORT_OPTION.label,
            icon: forYouIcon,
            href: forYouUrl,
          },
          ...(cleanUpUrl
            ? [
                {
                  value: "clean-up" as const,
                  text: m.button_text_clean_up,
                  label: m.button_label_clean_up,
                  icon: cleanUpIcon,
                  href: cleanUpUrl,
                },
              ]
            : []),
        ]
      : [
          allOption,
          {
            value: "shortest",
            text: m.button_text_shortest,
            label: m.button_label_shortest_first,
            icon: shortestIcon,
            href: shortestFirstUrl,
          },
        ],
  );

  const selectedSegment = $derived.by(() => {
    const segment = toHoardSortSegment({ sortBy, sortHow });
    return sortOptions.some((option) => option.value === segment)
      ? segment
      : "all";
  });

  const keepsStatusForShortest = $derived(
    selectedSegment !== "shortest" &&
      sortOptions.some((option) => option.value === "shortest"),
  );

  const onSortChange = (segment: HoardSortSegment) => {
    switch (segment) {
      case "for-you":
        return trackSort({ sortBy: "for_you", sortHow: "desc" });
      case "clean-up":
        return trackCleanup({ action: "open" });
      case "shortest":
        return trackSort({ sortBy: "runtime", sortHow: "asc" });
      case "all":
        return trackSort({ sortBy: "default", sortHow: "desc" });
    }
  };
</script>

{#snippet allIcon()}
  <BulletListIcon />
{/snippet}

{#snippet forYouIcon()}
  <FingerprintIcon />
{/snippet}

{#snippet cleanUpIcon()}
  <BroomIcon />
{/snippet}

{#snippet shortestIcon()}
  <ClockIcon />
{/snippet}

{#snippet sortSwitch()}
  <Toggler
    value={selectedSegment}
    options={sortOptions}
    onChange={onSortChange}
    variant={$isMobile ? "selected-label" : "icon-text"}
    ariaLabel={m.button_label_sort_list()}
  />
{/snippet}

{#if minutes > 0}
  <BannerContainer variant="fluid">
    <section
      class="trakt-watchlist-hoard"
      data-tier={tier}
      style:--hoard-progress={track.progress}
    >
      <span class="hoard-tier">{TIER_NAMES[tier]}</span>
      <p class="hoard-runtime">
        {headline}<small>{headlineLabel}</small>
      </p>
      <p class="hoard-done secondary">{doneLabel}</p>
      <div class="hoard-track" aria-hidden="true">
        <span class="hoard-track-fill"></span>
        <span class="hoard-track-dot"></span>
      </div>
      <div class="hoard-switch">
        {#if keepsStatusForShortest}
          <GlobalParameterSetter parameter={FilterKey.Status}>
            {@render sortSwitch()}
          </GlobalParameterSetter>
        {:else}
          {@render sortSwitch()}
        {/if}
      </div>
    </section>
  </BannerContainer>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watchlist-hoard {
    --hoard-accent: var(--blue-400);

    position: relative;
    overflow: hidden;

    display: grid;
    grid-template-areas:
      "tier runtime track switch"
      "done done track switch";
    grid-template-columns: auto auto 1fr auto;
    align-items: center;
    column-gap: var(--gap-m);
    row-gap: var(--gap-micro);

    width: 100%;
    box-sizing: border-box;

    padding: var(--gap-s) var(--gap-l);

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
      grid-template-areas:
        "tier switch"
        "runtime runtime"
        "done done"
        "track track";
      grid-template-columns: auto 1fr;
      row-gap: var(--gap-xs);
      padding: var(--gap-s) var(--gap-m);
    }
  }

  .hoard-tier {
    grid-area: tier;
    justify-self: start;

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
    grid-area: runtime;

    color: var(--hoard-accent);

    font-size: var(--font-size-title);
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
      font-size: var(--ni-32);
    }
  }

  .hoard-done {
    grid-area: done;

    font-size: var(--font-size-tag);
  }

  .hoard-switch {
    grid-area: switch;
    justify-self: end;
    min-width: 0;
  }

  .hoard-track {
    grid-area: track;

    position: relative;

    min-width: var(--ni-80);
    height: var(--ni-4);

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

    width: var(--ni-10);
    height: var(--ni-10);
    margin-block-start: calc(var(--ni-10) / -2);
    margin-inline-start: calc(var(--ni-10) / -2);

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
</style>
