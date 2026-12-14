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
  import HoardTierTag from "./HoardTierTag.svelte";
  import type { HoardLevelDown } from "./_internal/HoardLevelDown.ts";
  import type { HoardSortSegment } from "./_internal/HoardSortSegment.ts";
  import { toHoardSortSegment } from "./_internal/toHoardSortSegment.ts";
  import { toHoardTierName } from "./_internal/toHoardTierName.ts";
  import { toMessageParts } from "./_internal/toMessageParts.ts";
  import { observeScrolledPast } from "./_internal/observeScrolledPast.ts";
  import { NOOP_FN } from "$lib/utils/constants.ts";
  import { toHoardProgress } from "./toHoardProgress.ts";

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
    onScrolledPast,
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
    onScrolledPast?: (isScrolledPast: boolean) => void;
  } = $props();

  const { track: trackSort } = useTrack(AnalyticsEvent.ListSort);
  const { track: trackCleanup } = useTrack(AnalyticsEvent.WatchlistCleanup);

  const now = new Date();
  const locale = $derived(languageTag());

  const hoard = $derived(toHoardProgress({ minutes, itemCount, pace, now }));
  const tier = $derived(hoard.tier);
  const levelDown = $derived(hoard.levelDown);

  const headlineParts = $derived.by(() => {
    const timeToGo = hoard.timeToGo;

    switch (timeToGo.unit) {
      case "days":
        return [
          {
            text:
              timeToGo.count === 1
                ? m.text_hoard_to_go_days_one()
                : m.text_hoard_to_go_days_other({ count: timeToGo.count }),
            isValue: true,
          },
        ];
      case "months":
        return [
          {
            text: m.text_hoard_to_go_months_other({ count: timeToGo.count }),
            isValue: true,
          },
        ];
      case "years":
        return timeToGo.months === 0
          ? [
              {
                text: m.text_hoard_to_go_years_other({ years: timeToGo.years }),
                isValue: true,
              },
            ]
          : toMessageParts({
              format: m.text_hoard_to_go_years_months,
              values: {
                years: String(timeToGo.years),
                months: String(timeToGo.months),
              },
            });
    }
  });

  const formatCount = (count: number) =>
    new Intl.NumberFormat(getIntlLocale(locale)).format(count);

  const toLevelDownText = (level: HoardLevelDown | null) => {
    if (level == null) return "";

    if (level.unit === "titles") {
      return level.count === 1
        ? m.text_hoard_drop_titles_one({ tier: toHoardTierName(tier) })
        : m.text_hoard_drop_titles_other({
            count: formatCount(level.count),
            tier: toHoardTierName(tier),
          });
    }

    if (level.target === "empty") {
      return level.count === 1
        ? m.text_hoard_empty_nights_one()
        : m.text_hoard_empty_nights_other({ count: formatCount(level.count) });
    }

    return level.count === 1
      ? m.text_hoard_drop_nights_one({ tier: toHoardTierName(level.target) })
      : m.text_hoard_drop_nights_other({
          count: formatCount(level.count),
          tier: toHoardTierName(level.target),
        });
  };

  const toShortLevelDownText = (level: HoardLevelDown | null) => {
    if (level == null) return "";

    if (level.unit === "titles") {
      return level.count === 1
        ? m.text_hoard_drop_titles_one({ tier: toHoardTierName(tier, true) })
        : m.text_hoard_drop_titles_other({
            count: formatCount(level.count),
            tier: toHoardTierName(tier, true),
          });
    }

    if (level.target === "empty") {
      return level.count === 1
        ? m.text_hoard_empty_short_one()
        : m.text_hoard_empty_short_other({ count: formatCount(level.count) });
    }

    return level.count === 1
      ? m.text_hoard_drop_short_one({ tier: toHoardTierName(level.target) })
      : m.text_hoard_drop_short_other({
          count: formatCount(level.count),
          tier: toHoardTierName(level.target),
        });
  };

  const levelDownText = $derived(toLevelDownText(levelDown));
  const shortLevelDownText = $derived(toShortLevelDownText(levelDown));

  const targetName = $derived(
    levelDown?.unit === "nights" && levelDown.target !== "empty"
      ? toHoardTierName(levelDown.target)
      : m.text_hoard_empty(),
  );

  const finishDate = $derived(
    new Intl.DateTimeFormat(getIntlLocale(locale), {
      month: "short",
      year: "numeric",
    }).format(hoard.finishDate),
  );

  const paceParts = $derived(
    toMessageParts({
      format: m.text_hoard_pace_done,
      values: {
        pace: toHumanDuration({ minutes: hoard.minutesPerNight }, locale),
        date: finishDate,
      },
    }),
  );

  const nonstopParts = $derived(
    toMessageParts({
      format: m.text_hoard_nonstop,
      values: { duration: toListRuntime(minutes, locale) },
    }),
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
    variant={$isMobile ? "icon" : "icon-text"}
    ariaLabel={m.button_label_sort_list()}
  />
{/snippet}

{#snippet emphasised(parts: ReadonlyArray<{ text: string; isValue: boolean }>)}
  {#each parts as part, index (index)}
    {#if part.isValue}
      <strong>{part.text}</strong>
    {:else}
      {part.text}
    {/if}
  {/each}
{/snippet}

{#if minutes > 0}
  <BannerContainer variant="fluid">
    <section
      class="trakt-watchlist-hoard"
      data-tier={tier}
      use:observeScrolledPast={onScrolledPast ?? NOOP_FN}
    >
      <div class="hoard-headline">
        <span class="hoard-phone-only">
          <HoardTierTag {tier} short />
        </span>
        <p class="hoard-runtime">
          {#each headlineParts as part, index (index)}
            {#if part.isValue}
              {part.text}
            {:else}
              <small class="hoard-unit">{part.text}</small>
            {/if}
          {/each}
          <small>{m.text_hoard_to_go_label()}</small>
        </p>
        <p class="hoard-pace secondary">
          <span>{@render emphasised(paceParts)}</span>
          <span>{@render emphasised(nonstopParts)}</span>
        </p>
      </div>

      <div class="hoard-level" class:is-empty={levelDown == null}>
        <span class="hoard-wide-only">
          <HoardTierTag {tier} />
        </span>
        {#if levelDown?.unit === "nights" && levelDown.progress != null}
          <div
            class="hoard-level-track"
            role="progressbar"
            aria-label={m.label_hoard_level_down({ tier: targetName })}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(levelDown.progress * 100)}
            style:--hoard-progress={levelDown.progress}
          >
            <span class="hoard-level-fill"></span>
          </div>
          <span class="hoard-wide-only">
            <HoardTierTag tier={levelDown.target} />
          </span>
        {/if}
        {#if levelDownText}
          <p class="hoard-next hoard-wide-only">{levelDownText}</p>
          <p class="hoard-next hoard-phone-only">{shortLevelDownText}</p>
        {/if}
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
    display: grid;
    grid-template-areas:
      "headline switch"
      "level level";
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--gap-m);
    row-gap: var(--gap-s);

    width: 100%;
    box-sizing: border-box;

    padding: var(--gap-m) var(--gap-l);

    background: color-mix(
      in srgb,
      var(--color-card-background) 80%,
      transparent
    );
    border-radius: var(--border-radius-xl);
    box-shadow: var(--shadow-floating);

    @include for-mobile {
      column-gap: var(--gap-s);
      row-gap: var(--gap-xxs);
      padding: var(--ni-10) var(--gap-s);
    }
  }

  .hoard-phone-only {
    display: none;

    @include for-mobile {
      display: contents;
    }
  }

  .hoard-wide-only {
    display: contents;

    @include for-mobile {
      display: none;
    }
  }

  .hoard-headline {
    grid-area: headline;
    min-width: 0;

    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--gap-m);
    row-gap: var(--gap-xxs);

    @include for-mobile {
      flex-wrap: nowrap;
      align-items: center;
      column-gap: var(--ni-10);
    }
  }

  .hoard-runtime {
    color: var(--color-text-primary);

    font-size: var(--ni-32);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.01em;
    white-space: nowrap;

    small {
      margin-inline-start: var(--ni-6);

      color: var(--color-text-secondary);
      font-size: var(--font-size-text);
      font-weight: 600;
      letter-spacing: 0;
    }

    .hoard-unit {
      margin-inline-start: 0;
      font-size: var(--ni-18);
    }

    @include for-mobile {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;

      font-size: var(--ni-16);

      .hoard-unit {
        color: inherit;
        font-size: inherit;
        font-weight: inherit;
        letter-spacing: inherit;
      }
    }
  }

  /*
    The two phrases wrap only between each other. Each one carries its own
    dot in front; the dot of whichever phrase starts a line falls inside the
    clipped strip, so a wrapped line never starts with a separator.
  */
  .hoard-pace {
    --hoard-separator: var(--ni-20);

    display: flex;
    flex-wrap: wrap;
    margin-inline-start: calc(-1 * var(--hoard-separator));
    clip-path: inset(0 0 0 var(--hoard-separator));

    font-size: var(--font-size-text);

    :global([dir="rtl"]) & {
      clip-path: inset(0 var(--hoard-separator) 0 0);
    }

    > span {
      position: relative;
      padding-inline-start: var(--hoard-separator);
      white-space: nowrap;

      &::before {
        content: "·" / "";
        position: absolute;
        inset-inline-start: 0;
        width: var(--hoard-separator);
        text-align: center;
      }
    }

    strong {
      color: var(--color-text-primary);
      font-weight: 700;
    }

    @include for-mobile {
      display: none;
    }
  }

  .hoard-level {
    grid-area: level;
    min-width: 0;

    display: flex;
    align-items: center;
    gap: var(--ni-10);

    @include for-mobile {
      gap: var(--gap-s);

      &.is-empty {
        display: none;
      }
    }
  }

  .hoard-level-track {
    position: relative;
    overflow: hidden;
    flex: 1;
    min-width: var(--ni-44);

    height: var(--ni-6);

    border-radius: var(--border-radius-pill);
    background: color-mix(in srgb, var(--color-foreground) 12%, transparent);

    @include for-mobile {
      height: var(--ni-4);
    }
  }

  .hoard-level-fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;

    width: calc(var(--hoard-progress) * 100%);

    border-radius: inherit;
    background: linear-gradient(
      90deg,
      color-mix(in srgb, var(--color-text-primary) 35%, transparent),
      var(--color-text-primary)
    );

    transition: width var(--transition-increment) ease-out;

    @starting-style {
      width: 0;
    }

    :global([dir="rtl"]) & {
      background: linear-gradient(
        270deg,
        color-mix(in srgb, var(--color-text-primary) 35%, transparent),
        var(--color-text-primary)
      );
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  .hoard-next {
    flex-shrink: 0;

    color: var(--color-text-primary);
    font-size: var(--font-size-text);
    font-weight: 600;
    white-space: nowrap;

    @include for-mobile {
      flex-shrink: 1;
      min-width: 0;

      font-size: var(--font-size-text-small);
      white-space: normal;
    }
  }

  .hoard-switch {
    grid-area: switch;
    justify-self: end;
    min-width: 0;

    @include for-mobile {
      --segmented-select-segment-height: var(--ni-24);
    }
  }
</style>
