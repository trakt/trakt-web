<script lang="ts">
  import { page } from "$app/state";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import InfoIcon from "$lib/components/icons/InfoIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import StemLinkTag from "$lib/components/media/tags/StemLinkTag.svelte";
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { CrewPositions } from "$lib/requests/models/CrewPosition";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import {
    PORTRAIT_CONTEXT_PARAM,
    SOURCE_PARAM,
  } from "$lib/sections/summary/constants.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { useMedia } from "$lib/stores/css/useMedia";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { breakpointTabletSmMax } from "$style/scss/variables/index.ts";
  import { combineLatest, distinctUntilChanged, map } from "rxjs";
  import SummaryHeaderTitle from "../header-kit/SummaryHeaderTitle.svelte";
  import SummaryHeaderKicker from "../media/header/_internal/SummaryHeaderKicker.svelte";
  import SummaryMarkdownOverview from "../summary/SummaryMarkdownOverview.svelte";
  import { mapToPersonFacts } from "./_internal/mapToPersonFacts.ts";
  import { mapToPersonStats } from "./_internal/mapToPersonStats.ts";
  import type { PersonStripColumn } from "./_internal/models/PersonStripColumn.ts";
  import PersonActionsBar from "./_internal/PersonActionsBar.svelte";
  import {
    PERSON_BACKDROP_PARAM,
    toPersonBackdropVariant,
  } from "./_internal/PersonBackdropVariant.ts";
  import ManyFaces from "./_internal/ManyFaces.svelte";
  import PersonMastheadBackdrop from "./_internal/PersonMastheadBackdrop.svelte";
  import PersonPortraitFlip from "./_internal/PersonPortraitFlip.svelte";
  import PersonStrip from "./_internal/PersonStrip.svelte";
  import { parsePortraitContext } from "./_internal/parsePortraitContext.ts";
  import { useManyFaces } from "./_internal/useManyFaces.ts";
  import { usePersonPortrait } from "./_internal/usePersonPortrait.ts";
  import { toPersonPlace } from "./_internal/toPersonPlace.ts";
  import { toPersonStripColumns } from "./_internal/toPersonStripColumns.ts";
  import { usePersonBackdropMedia } from "./_internal/usePersonBackdropMedia.ts";
  import { usePersonCreditCounts } from "./_internal/usePersonCreditCounts.ts";
  import { usePersonStrip } from "./_internal/usePersonStrip.ts";

  /*
    The person page as a member of the Summary 3.0 family: the title page's
    kicker, title, status pill, action bar, strip columns and phone tabs,
    around a headshot instead of a poster.

    The backdrop is borrowed, not owned. A person carries no artwork of their
    own, so their headshot sits behind them, blurred; `?backdrop=` still
    reaches the alternatives - see PersonBackdropVariant.
  */
  const {
    person,
    positions,
  }: { person: PersonSummary; positions?: CrewPositions } = $props();

  const slug$ = fromRune(() => person.slug);
  const backdropMedia = usePersonBackdropMedia(slug$);

  const { isEnabled } = useFeatureFlag();
  const isGradientBackdropEnabled = isEnabled(FeatureFlag.PosterGradientBackdrop);
  const isAwardsEnabled = isEnabled(FeatureFlag.Awards);
  const isPortraitsEnabled = isEnabled(FeatureFlag.CharacterPortraits);

  const portrait = usePersonPortrait({
    slug$,
    personId$: fromRune(() => person.id),
    context$: combineLatest([
      isPortraitsEnabled,
      fromRune(() => page.url.searchParams.get(PORTRAIT_CONTEXT_PARAM)),
    ]).pipe(
      map(([isEnabled, value]) => (isEnabled ? value : null)),
      distinctUntilChanged(),
      map(parsePortraitContext),
    ),
  });

  let isFlipped = $state(false);

  $effect(() => {
    void person.slug;
    isFlipped = false;
  });

  const readyPortrait = $derived(
    $portrait?.status === "ready" ? $portrait.portrait : null,
  );
  const isPortraitPending = $derived($portrait?.status === "pending");

  const isManyFacesEnabled = isEnabled(FeatureFlag.ManyFaces);
  const manyFaces = useManyFaces({
    isEnabled$: combineLatest([
      isManyFacesEnabled,
      fromRune(() => person.deathDate != null),
    ]).pipe(map(([isOn, hasDied]) => isOn && hasDied)),
    slug$,
    personId$: fromRune(() => person.id),
    headshot$: fromRune(() => person.headshot.url.medium),
  });

  /*
    Arriving from a cast tap, that character leads the hand; when it has no
    face there, the cast-tap portrait keeps the stage.
  */
  const manyFacesStart = $derived.by(() => {
    if (!$isPortraitsEnabled) return undefined;
    const context = parsePortraitContext(
      page.url.searchParams.get(PORTRAIT_CONTEXT_PARAM),
    );
    if (!context) return undefined;
    if (context.media !== "movie") return -1;
    return ($manyFaces ?? []).findIndex((face) => face.movieId === context.id);
  });
  const isManyFaces = $derived(
    ($manyFaces?.length ?? 0) > 1 && manyFacesStart !== -1,
  );
  let manyFacesBandSrc = $state<string | null>(null);
  let isManyFaceFront = $state(false);


  const backdropVariant = $derived.by(() => {
    const requested = page.url.searchParams.get(PERSON_BACKDROP_PARAM);
    if (requested != null) return toPersonBackdropVariant(requested);
    if ($isGradientBackdropEnabled && $backdropMedia?.colors) return "colors";
    return toPersonBackdropVariant(null);
  });

  const hasBackdrop = $derived.by(() => {
    if (backdropVariant === "headshot") return true;
    if (backdropVariant === "none") return false;
    return $backdropMedia != null;
  });

  /* The department the filmography is filtered to, else what they are known for. */
  const department = $derived(
    positions?.movies ?? positions?.shows ?? person.knownFor ?? "acting",
  );

  const kicker = $derived(
    `${m.translated_value_type_person()} · ${toTranslatedPosition(department)}`,
  );
  const place = $derived(toPersonPlace(person.birthplace));

  const creditCounts = usePersonCreditCounts(slug$);
  const stats = $derived(
    mapToPersonStats({ slug: person.slug, credits: $creditCounts }),
  );

  const strip = usePersonStrip({
    slug$,
    department$: fromRune(() => department),
    total$: creditCounts.pipe(map((counts) => counts.movies + counts.shows)),
  });

  const watched = $derived($strip?.watched ?? { watched: 0, total: 0 });

  const columns = $derived(
    toPersonStripColumns({
      watched: watched.watched,
      knownFor: $strip?.knownFor.length ?? 0,
      awards: $isAwardsEnabled ? ($strip?.awards.length ?? 0) : 0,
    }),
  );

  const facts = $derived(mapToPersonFacts({ person, now: new Date() }));
  const lifeSpanKey = $derived(
    person.birthday && person.deathDate ? "birthday" : null,
  );

  const { buildDrawerLink } = summaryDrawerNavigation();
  const detailsLink = $derived(buildDrawerLink(SummaryDrawers.Details));
  const historyHref = $derived(UrlBuilder.credits.history(person.slug));

  const stripLinks = $derived({
    history: {
      href: historyHref,
      label: m.button_label_view_person_history({ name: person.name }),
    },
    "known-for": {
      href:
        $strip?.knownFor.at(0)?.media.type === "show"
          ? UrlBuilder.credits.shows(person.slug)
          : UrlBuilder.credits.movies(person.slug),
      label: m.button_label_view_person_filmography({ name: person.name }),
    },
    awards: {
      ...buildDrawerLink(SummaryDrawers.Awards, { [SOURCE_PARAM]: "header" }),
      label: m.button_label_view_awards({ title: person.name }),
    },
  } satisfies Record<PersonStripColumn, unknown>);

  /* Three lines of biography from tablet up, two on a phone. */
  const isPhone = useMedia(`(max-width: ${breakpointTabletSmMax})`);
  const biographyLines = $derived($isPhone ? 2 : 3);
</script>

{#snippet watchedTag()}
  <StemLinkTag
    label={m.tag_text_person_watched_count({
      watched: watched.watched,
      total: watched.total,
    })}
    link={{ href: historyHref }}
  >
    {#snippet icon()}
      <TrackIcon />
    {/snippet}
  </StemLinkTag>
{/snippet}

<article
  class="trakt-people-masthead-header"
  data-has-backdrop={hasBackdrop}
>
  {#if hasBackdrop}
    <div class="masthead-backdrop">
      <PersonMastheadBackdrop
        variant={backdropVariant}
        {person}
        media={$backdropMedia}
        portraitSrc={isManyFaces
          ? (manyFacesBandSrc ?? undefined)
          : readyPortrait?.url}
        isPortraitFront={isManyFaces ? isManyFaceFront : !isFlipped}
        isHeld={isManyFaces ? false : isPortraitPending}
      />
    </div>
  {/if}

  <div class="masthead-content">
    <div class="masthead-portrait">
      {#if isManyFaces && $manyFaces}
        {#key person.slug}
          <ManyFaces
            {person}
            faces={$manyFaces}
            startIndex={manyFacesStart}
            watchedTag={watched.watched > 0 ? watchedTag : undefined}
            bind:bandSrc={manyFacesBandSrc}
            bind:isFaceFront={isManyFaceFront}
          />
        {/key}
      {:else if readyPortrait || isPortraitPending}
        <PersonPortraitFlip
          {person}
          portrait={readyPortrait}
          bind:isFlipped
          tags={watched.watched > 0 ? watchedTag : undefined}
        />
      {:else}
        <SummaryPoster
          src={person.headshot.url.medium}
          alt={person.name}
          tags={watched.watched > 0 ? watchedTag : undefined}
          isPriority
        />
      {/if}
    </div>

    <div class="masthead-kicker">
      <SummaryHeaderKicker {kicker} status={place} variant="inline" />
    </div>

    <SummaryHeaderTitle title={person.name} />

    {#if facts.length > 0}
      <div class="masthead-meta">
        {#each facts as fact, index (fact.key)}
          {#if index > 0}
            <span
              class="meta-dot"
              data-wrap={facts.at(index - 1)?.key === lifeSpanKey}
              aria-hidden="true">·</span
            >
          {/if}
          <span class="meta-fact">{fact.inlineValue}</span>
        {/each}

        <div class="meta-details">
          <ActionButton
            href={detailsLink.href}
            noscroll={detailsLink.noscroll}
            replacestate={detailsLink.replacestate}
            label={m.button_label_details({ title: person.name })}
            style="ghost"
            size="small"
          >
            <InfoIcon />
          </ActionButton>
        </div>
      </div>
    {/if}

    <div class="masthead-actions">
      <PersonActionsBar {person} {stats} />
    </div>

    {#if person.biography}
      <div class="masthead-deck">
        <SummaryMarkdownOverview
          title={person.name}
          overview={person.biography}
          lineCount={biographyLines}
        />
      </div>
    {/if}

    {#if $strip && columns.length > 0}
      <div class="masthead-strip">
        <PersonStrip strip={$strip} {columns} links={stripLinks} />
      </div>
    {/if}
  </div>
</article>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "../header-kit/backdropDissolve" as dissolve;

  .trakt-people-masthead-header {
    /*
      The hero's geometry, derived from the portrait, which is exactly as big
      as a title page's poster at every width - same clamp on desktop, same
      fixed sizes on tablet and phone. The band behind it starts at the card's
      top, runs past the portrait's foot and fades out under the name.
    */
    --portrait-width: clamp(var(--ni-132), min(19vw, 26vh), var(--ni-240));
    --portrait-height: calc(var(--portrait-width) * 1.5);
    --portrait-ratio: 2 / 3;
    /*
      The title page's placement: the portrait stands this far above the
      band, its foot lands on the band's bottom edge, and the card's top
      margin carries the same amount so the navbar keeps its distance.
    */
    --portrait-overhang: var(--ni-32);
    --backdrop-height: calc(var(--portrait-height) - var(--portrait-overhang));
    --backdrop-overlap: calc(-1 * var(--portrait-height));

    --person-title-size: var(--ni-48);
    --person-title-line: calc(var(--ni-52) + var(--ni-2));

    /* One size for every name: the range of lengths is narrow. */
    --title-size-large: var(--person-title-size);
    --title-size-medium: var(--person-title-size);
    --title-size-small: var(--person-title-size);
    --title-scale: 1;
    --title-measure: 20ch;

    position: relative;

    /*
      The title page's card: rounded, on the page background, with a stroke
      that fades out downward. Not `overflow: hidden` - the action bar's menu
      opens out of this card. The band clips itself to the top corners.
    */
    border-radius: var(--border-radius-l);
    background: var(--color-background);

    box-sizing: border-box;
    /* Matches the measure the lists below use, so the edges line up. */
    max-width: var(--list-inner-width);
    margin: calc(var(--gap-m) + var(--portrait-overhang))
      var(--layout-distance-side) var(--gap-m);

    &::before {
      @include dissolve.masthead-stroke;
    }

    /* Tablet and phone: no card frame, as on the title page. */
    @include for-tablet-lg-and-below {
      --person-title-size: var(--ni-44);
      --person-title-line: calc(var(--ni-48) + var(--ni-2));

      --hero-top: var(--ni-48);
      --backdrop-overlap: calc(var(--hero-top) - var(--backdrop-height));

      margin-top: 0;
      border-radius: 0;
      background: transparent;

      &::before {
        display: none;
      }
    }

    @include for-tablet-lg {
      --portrait-width: var(--ni-440);
      --portrait-height: 631px;
      --portrait-ratio: 440 / 631;
      --backdrop-height: 804px;
    }

    @include for-tablet-sm-and-below {
      --portrait-width: var(--ni-292);
      --portrait-height: 418px;
      --portrait-ratio: 292 / 418;
      --backdrop-height: 608px;

      --person-title-size: calc(var(--ni-32) + var(--ni-2));
      --person-title-line: var(--ni-38);
    }
  }

  .masthead-backdrop {
    height: var(--backdrop-height);

    overflow: hidden;
    border-start-start-radius: var(--border-radius-l);
    border-start-end-radius: var(--border-radius-l);

    @include for-tablet-lg-and-below {
      /* Wall to wall and up under the page's top offset, as the title page. */
      margin-block-start: calc(-1 * var(--content-offset-top, 0px));
      margin-inline: calc(-1 * var(--layout-distance-side));
      height: calc(var(--backdrop-height) + var(--content-offset-top, 0px));
      border-radius: 0;
    }
  }

  .masthead-content {
    position: relative;
    /* Above the card's stroke, which rides at --layer-raised. */
    z-index: var(--layer-floating);

    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;

    width: 100%;
    max-width: var(--ni-1280);
    margin-inline: auto;
    box-sizing: border-box;

    padding: 0 clamp(var(--gap-m), 8vw, var(--ni-120)) var(--ni-32);

    /* Below desktop the page gutter alone frames the column. */
    @include for-tablet-lg-and-below {
      padding-inline: 0;
    }
  }

  .trakt-people-masthead-header[data-has-backdrop="true"] .masthead-content {
    margin-top: var(--backdrop-overlap);
  }

  .trakt-people-masthead-header[data-has-backdrop="false"] .masthead-content {
    padding-top: var(--gap-m);
  }

  .masthead-portrait {
    --summary-poster-width: var(--portrait-width);
    --summary-poster-radius: var(--border-radius-m);

    position: relative;

    :global(.trakt-summary-poster-container) {
      --poster-aspect-ratio: var(--portrait-ratio);

      gap: var(--ni-12);
    }

    /* The status pill sits in the flow under the photo, never on it. */
    :global(.trakt-summary-poster-tags) {
      position: static;
      transform: none;
    }

    /*
      The title page's cast shadow: the portrait's top stands clear of the
      band, so the throw reaches furthest there and thins as it falls.
    */
    &::before {
      content: "";

      position: absolute;
      inset: calc(-1.4 * var(--portrait-overhang)) var(--ni-10) var(--ni-4);
      z-index: -1;

      border-radius: var(--border-radius-l);
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--color-shadow) 60%, transparent) 0%,
        color-mix(in srgb, var(--color-shadow) 34%, transparent) 45%,
        color-mix(in srgb, var(--color-shadow) 12%, transparent) 78%,
        transparent 100%
      );
      filter: blur(var(--ni-16));

      pointer-events: none;
    }

    /* Tablet and phone: the portrait sits inside the band, not proud of it. */
    @include for-tablet-lg-and-below {
      --summary-poster-radius: var(--ni-12);
      --summary-poster-shadow: 0 var(--ni-24) calc(var(--ni-48) + var(--ni-2))
        color-mix(in srgb, var(--color-shadow) 55%, transparent);

      &::before {
        display: none;
      }
    }
  }

  /* A box for the kicker, so it can take the stack's spacing. */
  .masthead-kicker {
    display: flex;
    justify-content: center;

    margin-top: var(--ni-12);
  }

  .trakt-people-masthead-header
    .masthead-content
    :global(.trakt-summary-header-title) {
    margin: var(--ni-8) 0 0;

    font-weight: 800;
    line-height: var(--person-title-line);
  }

  /*
    Born, age, height: one line under the name, each part saying what it is,
    with the title page's info mark closing the row.
  */
  .masthead-meta {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;

    margin-top: var(--ni-10);

    color: var(--color-text-secondary);

    /* Sized on the spans: the global sheet sets every bare span to 14px. */
    .meta-fact,
    .meta-dot {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: var(--ni-22);

      @include for-tablet-sm-and-below {
        font-size: var(--ni-14);
      }
    }

    .meta-fact {
      white-space: nowrap;
    }

    .meta-dot {
      /* 8px either side; --ni-8 is 6px. */
      margin-inline: calc(var(--ni-4) * 2);

      color: var(--color-text-quiet);
      opacity: 0.6;
    }

    /* On a phone a life span takes the first line; age and height follow. */
    .meta-dot[data-wrap="true"] {
      @include for-tablet-sm-and-below {
        flex-basis: 100%;
        height: 0;
        margin: 0;
        overflow: hidden;
      }
    }

    /*
      The small ActionButton pads itself out to its 40px target; pulling the
      visual back in keeps the mark on the row's text rhythm without giving
      up the target size.
    */
    .meta-details {
      display: inline-flex;
      align-items: center;

      margin-block: calc(-1 * var(--ni-10));
      margin-inline-start: var(--ni-4);

      :global(svg) {
        width: var(--ni-28);
        height: var(--ni-28);
      }
    }
  }

  .masthead-actions {
    display: flex;
    justify-content: center;

    max-width: 100%;
    margin-top: var(--ni-20);

    @include for-tablet-sm-and-below {
      width: 100%;
    }
  }

  .masthead-deck {
    max-width: var(--ni-640);
    margin-top: var(--ni-20);

    color: var(--color-text-secondary);
    /* Prose reads from its start edge: a long biography centred is ragged on both sides. */
    text-align: start;
    text-wrap: pretty;

    /* ClampedText lays text and control out as a row; here they stack. */
    :global(.trakt-clamped-text) {
      flex-direction: column;
      align-items: flex-start;
      /* 8px under the text; --ni-8 is 6px. */
      gap: calc(var(--ni-4) * 2);
    }

    :global(.line-clamp-content),
    :global(.trakt-inline-markdown) {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: var(--ni-22);

      @include for-tablet-sm-and-below {
        font-size: var(--ni-14);
        line-height: var(--ni-20);
      }
    }

    :global(.trakt-inline-markdown a) {
      color: var(--color-text-primary);
      text-decoration: underline;
      text-decoration-thickness: var(--ni-1);
      text-decoration-color: var(--shade-500);
      text-underline-offset: var(--ni-3);

      transition: text-decoration-color var(--transition-increment) ease-in-out;
    }

    @include for-mouse {
      :global(.trakt-inline-markdown a:hover) {
        text-decoration-color: var(--color-text-primary);
      }
    }

    :global(.trakt-inline-markdown a:focus-visible) {
      text-decoration-color: var(--color-text-primary);
    }
  }

  .masthead-strip {
    width: 100%;
    margin-top: var(--ni-32);

    @include for-tablet-sm-and-below {
      margin-top: var(--ni-22);
    }
  }
</style>
