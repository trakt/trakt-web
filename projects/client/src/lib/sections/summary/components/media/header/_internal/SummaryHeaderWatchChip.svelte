<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import GlobeIcon from "$lib/components/icons/GlobeIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import StreamingServiceLogo from "$lib/components/media/streaming-service/StreamingServiceLogo.svelte";
  import { StreamingServiceLogoIntlProvider } from "$lib/components/media/streaming-service/StreamingServiceLogoIntlProvider";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { getLanguageAndRegion, getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import type { StreamingServiceOption } from "$lib/requests/models/StreamingServiceOptions";
  import { toHumanDay } from "$lib/utils/formatting/date/toHumanDay";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { toCountryName } from "$lib/utils/formatting/intl/toCountryName";
  import type { WatchSlotState } from "./WatchSlotState";

  /*
    Where to watch as one control in the action tray: the lead service's own
    logo, bare, and a caret out to the full view. The logo is the answer, so
    it carries no words; the tooltip names the control and the link label
    names it for screen readers. One logo, not a fan: overlapped marks showed
    as clipped slivers, and the full view already lists the rest.

    With nothing to stream it keeps its place and says why in two lines: a
    small caps kicker over a bold value ("In theaters / Since Nov 6", "Not in
    Spain / 12 countries", "Releases / Dec 18"). Until the lookup lands it
    just names itself.

    `labeled` is the pill under the tray on phones and tablets, where no
    tooltip ever shows: it names itself, "Where to Watch [logo] ›". The label
    leads rather than wrapping the logo in a sentence ("Watch on …"), so no
    language has to fit its word order around a picture. Without a logo it
    reads on one line instead: the kicker, then the value as quiet text.
  */
  type DrawerLink = {
    href: string;
    noscroll?: boolean;
    replacestate?: boolean;
  };

  type SlotCopy = {
    kicker: string;
    value: string;
    inline: string;
    tooltip: string;
    isGlobe: boolean;
  };

  const {
    service,
    state = null,
    country,
    link,
    labeled = false,
  }: {
    service: StreamingServiceOption | null;
    state?: WatchSlotState | null;
    country: string;
    link: DrawerLink;
    labeled?: boolean;
  } = $props();

  const { language } = getLanguageAndRegion();
  const { track } = useTrack(AnalyticsEvent.WhereToWatchOpen);

  const countryName = $derived(toCountryName(country, language));

  /* A date in another year carries it, so next January never reads as this one. */
  function toSlotDate(date: Date) {
    const isThisYear = date.getFullYear() === new Date().getFullYear();

    return isThisYear
      ? toHumanShortDate(date, language)
      : toHumanDay({ date, locale: getLocale(), format: "short" });
  }

  function toSlotCopy(slot: WatchSlotState | null): SlotCopy | null {
    switch (slot?.kind) {
      case "theaters": {
        const date = toSlotDate(slot.date);
        const isDigital = slot.dateKind === "digital";

        return {
          kicker: m.tag_text_watch_slot_in_theaters(),
          value: isDigital
            ? m.text_watch_slot_digital_date({ date })
            : m.text_watch_slot_since_date({ date }),
          inline: isDigital
            ? m.text_watch_slot_digital_date_inline({ date })
            : m.text_watch_slot_since_date_inline({ date }),
          tooltip: isDigital
            ? m.text_watch_slot_tooltip_digital({ country: countryName, date })
            : m.text_watch_slot_tooltip_since({ country: countryName, date }),
          isGlobe: false,
        };
      }
      case "released": {
        const date = toSlotDate(slot.date);

        return {
          kicker: m.tag_text_watch_slot_in_theaters(),
          value: m.text_watch_slot_since_date({ date }),
          inline: m.text_watch_slot_since_date_inline({ date }),
          tooltip: m.text_watch_slot_tooltip_released({ date }),
          isGlobe: false,
        };
      }
      case "soon": {
        const date = toSlotDate(slot.date);

        return {
          kicker: m.tag_text_watch_slot_in_theaters(),
          value: date,
          inline: date,
          tooltip: m.text_watch_slot_tooltip_soon({
            country: countryName,
            date,
          }),
          isGlobe: false,
        };
      }
      case "upcoming": {
        const date = toSlotDate(slot.date);
        const isShow = slot.mediaType === "show";

        return {
          kicker: isShow
            ? m.tag_text_watch_slot_premieres()
            : m.tag_text_watch_slot_releases(),
          value: date,
          inline: date,
          tooltip: isShow
            ? m.text_watch_slot_tooltip_premieres({ date })
            : m.text_watch_slot_tooltip_releases({ date }),
          isGlobe: false,
        };
      }
      case "elsewhere": {
        const count = slot.countries;
        const isOne = count === 1;

        return {
          kicker: m.tag_text_watch_slot_not_in_country({
            country: countryName,
          }),
          value: isOne
            ? m.text_watch_slot_countries_one({ count })
            : m.text_watch_slot_countries_other({ count }),
          inline: isOne
            ? m.text_watch_slot_streams_in_countries_one({ count })
            : m.text_watch_slot_streams_in_countries_other({ count }),
          tooltip: isOne
            ? m.text_watch_slot_tooltip_elsewhere_one({
              country: countryName,
              count,
            })
            : m.text_watch_slot_tooltip_elsewhere_other({
              country: countryName,
              count,
            }),
          isGlobe: true,
        };
      }
      case "none":
        return {
          kicker: m.tag_text_watch_slot_not_streaming(),
          value: m.text_watch_slot_anywhere_yet(),
          inline: m.text_watch_slot_anywhere_yet_inline(),
          tooltip: m.text_watch_slot_tooltip_none(),
          isGlobe: false,
        };
      default:
        return null;
    }
  }

  const copy = $derived(service ? null : toSlotCopy(state));

  const tooltip = $derived(
    copy?.tooltip ??
      (service
        ? m.list_title_where_to_watch()
        : m.text_not_available_to_stream()),
  );
</script>

<Tooltip content={tooltip} variant="compact">
  <Link
    href={link.href}
    noscroll={link.noscroll}
    replacestate={link.replacestate}
    label={m.button_label_view_all_where_to_watch()}
    color="inherit"
    onclick={() =>
    track({
      state: service ? "here" : (state?.kind ?? "none"),
      placement: labeled ? "pill" : "tray",
    })}
  >
    <span class="trakt-summary-header-watch-chip" data-labeled={labeled}>
      {#if copy && labeled}
        <span class="watch-chip-label">{copy.kicker}</span>
        <span class="watch-chip-value-inline">{copy.inline}</span>
      {:else if copy}
        <span class="watch-chip-stack">
          <span class="watch-chip-kicker">{copy.kicker}</span>
          <span class="watch-chip-value">
            {#if copy.isGlobe}
              <span class="watch-chip-globe" aria-hidden="true">
                <GlobeIcon />
              </span>
            {/if}
            {copy.value}
          </span>
        </span>
      {:else if labeled || !service}
        <span class="watch-chip-label">{m.list_title_where_to_watch()}</span>
      {/if}

      <!-- The logo's stand-in where a sentence will not fit; hidden by default. -->
      {#if !service && !labeled}
        <span class="watch-chip-compact" aria-hidden="true">
          <span class="watch-chip-globe"><GlobeIcon /></span>
          {#if state?.kind === "elsewhere"}{state.countries}{/if}
        </span>
      {/if}

      {#if service}
        <span class="watch-chip-mark">
          <StreamingServiceLogo
            source={service.source}
            {country}
            i18n={StreamingServiceLogoIntlProvider}
          />
        </span>
      {/if}

      <span class="watch-chip-caret" aria-hidden="true">
        <CaretRightIcon />
      </span>
    </span>
  </Link>
</Tooltip>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /*
    The tray's own hover language: bare at rest, a pill of wash on hover, on
    the same box as the buttons beside it.
  */
  .trakt-summary-header-watch-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-6);

    box-sizing: border-box;
    min-height: var(--action-button-size, var(--ni-48));
    padding-inline: var(--ni-12);
    border-radius: var(--border-radius-pill);

    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, transform;

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 10%,
          transparent
        );

        .watch-chip-caret {
          opacity: 0.9;
        }

        .watch-chip-label {
          color: var(--color-text-primary);
        }
      }
    }

    &:active {
      transform: scale(0.97);
    }

    /* The pill under the tray wears the tray's own glass, a size smaller. */
    &[data-labeled="true"] {
      gap: var(--ni-8);
      min-height: var(--ni-40);
      padding-inline: var(--ni-16) var(--ni-12);

      background-color: color-mix(
        in srgb,
        var(--color-foreground) 3.5%,
        transparent
      );
      box-shadow: inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 10%, transparent);

      .watch-chip-mark {
        height: var(--ni-20);
      }

      .watch-chip-mark :global(.trakt-streaming-service-logo img) {
        max-height: var(--ni-18);
        max-width: var(--ni-56);
      }

      .watch-chip-mark :global(.trakt-streaming-service-logo svg) {
        height: var(--ni-18);
        max-width: var(--ni-56);
      }
    }
  }

  /*
    The logo sits bare in the tray, like the emoji, stars and heart beside
    it - a boxed tile was the one framed thing in the row. Every logo fits
    one box, so a wide wordmark and a square mark land at a similar weight.
  */
  .watch-chip-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;

    height: var(--ni-24);

    :global(.trakt-streaming-service-logo) {
      justify-content: center;
    }

    :global(.trakt-streaming-service-logo img) {
      width: auto;
      height: auto;
      max-width: var(--ni-64);
      max-height: var(--ni-22);
      object-fit: contain;

      /* API logos are drawn white; the light theme darkens them. */
      filter: var(--streaming-service-logo-filter);
    }

    :global(.trakt-streaming-service-logo svg) {
      width: auto;
      height: var(--ni-22);
      max-width: var(--ni-64);
    }

    :global(.trakt-channel-separator),
    :global(.trakt-channel-logo) {
      display: none;
    }

    :global(.trakt-streaming-service-logo span) {
      max-width: var(--ni-80);
      font-size: var(--font-size-tag);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  /* Two classes deep: Link pins the colour of spans inside it at (0,2,1). */
  .trakt-summary-header-watch-chip .watch-chip-label {
    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: var(--ni-24);
    white-space: nowrap;
    color: var(--color-text-secondary);

    transition: color var(--transition-increment) ease-out;
  }

  .watch-chip-stack {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-2);
  }

  .trakt-summary-header-watch-chip .watch-chip-kicker {
    font-size: var(--font-size-tag);
    font-weight: 700;
    line-height: var(--ni-12);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--color-text-secondary);
  }

  .trakt-summary-header-watch-chip .watch-chip-value {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);

    font-size: var(--font-size-text-small);
    font-weight: 700;
    line-height: var(--ni-16);
    white-space: nowrap;
    color: var(--color-text-primary);
  }

  .watch-chip-globe {
    display: inline-flex;
    flex: none;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .trakt-summary-header-watch-chip .watch-chip-compact {
    display: none;
    align-items: center;
    gap: var(--ni-4);

    font-size: var(--ni-14);
    font-weight: 700;
    line-height: var(--ni-16);
    white-space: nowrap;
    color: var(--color-text-primary);

    .watch-chip-globe :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }
  }

  .trakt-summary-header-watch-chip .watch-chip-value-inline {
    font-size: var(--font-size-text-small);
    white-space: nowrap;
    color: var(--color-text-secondary);
  }

  .watch-chip-caret {
    display: inline-flex;
    align-items: center;

    color: var(--color-text-primary);
    opacity: 0.55;
    transition: opacity var(--transition-increment) ease-out;

    font-size: var(--font-size-text);

    :global(svg) {
      height: 1em;
      width: auto;
    }
  }
</style>
