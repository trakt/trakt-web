<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import type { ListDrilldownProps } from "$lib/components/lists/section-list/models/ListDrilldownProps";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import SkeletonList from "$lib/components/lists/SkeletonList.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import { useFilter } from "$lib/features/filters/useFilter";
  import * as m from "$lib/features/i18n/messages";
  import type {
    CrewPosition,
    CrewPositions,
  } from "$lib/requests/models/CrewPosition";
  import { crewPositionSchema } from "$lib/requests/models/CrewPosition";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import CreditMediaItem from "$lib/sections/lists/components/CreditMediaItem.svelte";
  import NoFilterResultsPlaceholder from "$lib/sections/lists/drilldown/NoFilterResultsPlaceholder.svelte";
  import { useCreditsList } from "$lib/sections/lists/stores/useCreditsList";
  import { mediaListHeightResolver } from "$lib/sections/lists/utils/mediaListHeightResolver";
  import { useDefaultCardVariant } from "$lib/stores/useDefaultCardVariant";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { buildParamString } from "$lib/utils/url/buildParamString";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { of } from "rxjs";
  import { toPersonCreditRoles } from "./_internal/toPersonCreditRoles.ts";

  /*
    A person's credits as one section: the departments they worked in as
    pills, then Movies and Shows on the season pills, each with its count,
    over a single rail. Replaces the separate Movies and Shows rails and
    their department dropdowns.
  */
  const CREDIT_TYPE_PARAM = "type";

  const {
    person,
    positions,
  }: { person: PersonSummary; positions?: CrewPositions } = $props();

  const { filterMap, isFiltered } = useFilter();
  const { mode } = useDiscover();

  const slug$ = fromRune(() => person.slug);

  const movies = useCreditsList({
    type$: of<MediaType>("movie"),
    slug$,
    filter$: filterMap,
    mode$: mode,
  });
  const shows = useCreditsList({
    type$: of<MediaType>("show"),
    slug$,
    filter$: filterMap,
    mode$: mode,
  });

  const { credits: movieCredits, isLoading: isMoviesLoading } = movies;
  const { credits: showCredits, isLoading: isShowsLoading } = shows;

  const roles = $derived(
    toPersonCreditRoles({ movies: $movieCredits, shows: $showCredits }),
  );

  const requested = $derived(
    positions?.movies ?? positions?.shows ?? person.knownFor ?? "acting",
  );
  const role = $derived(
    roles.find((entry) => entry.position === requested) ?? roles.at(0),
  );

  const typeOptions = $derived(
    [
      {
        value: "movie" as const,
        text: m.list_title_movie_credits(),
        count: role?.movies ?? 0,
      },
      {
        value: "show" as const,
        text: m.list_title_show_credits(),
        count: role?.shows ?? 0,
      },
    ].filter((option) => option.count > 0),
  );

  const type = $derived.by((): MediaType => {
    const wanted = page.url.searchParams.get(CREDIT_TYPE_PARAM);
    const match = typeOptions.find((option) => option.value === wanted);

    return match?.value ?? typeOptions.at(0)?.value ?? "movie";
  });

  const list = $derived(
    role
      ? ((type === "movie" ? $movieCredits : $showCredits)?.get(
          role.position,
        ) ?? [])
      : [],
  );

  const isLoading = $derived($isMoviesLoading || $isShowsLoading);
  const defaultVariant = $derived(useDefaultCardVariant(type));

  const roleOptions = $derived(
    roles.map((entry) => ({
      value: entry.position,
      text: toTranslatedPosition(entry.position),
      count: entry.movies + entry.shows,
    })),
  );

  /*
    Through goto, replacing the entry: the page's other parameters ride
    along and flicking between pills does not fill the back button.
  */
  const navigate = (params: Record<string, string>) => {
    const next = new URL(page.url);
    Object.entries(params).forEach(([key, value]) =>
      next.searchParams.set(key, value),
    );

    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(`${next.pathname}${next.search}`, {
      noScroll: true,
      replaceState: true,
      keepFocus: true,
    });
  };

  const selectRole = (value: string) => {
    const position = crewPositionSchema.safeParse(value).data;
    if (!position) return;

    navigate({ movies: position, shows: position });
  };

  const selectType = (value: MediaType) =>
    navigate({ [CREDIT_TYPE_PARAM]: value });

  const toDrilldownAction = (): ListDrilldownProps | undefined => {
    if (!role) return undefined;

    const source = { id: "credits" } as const;
    const label = m.button_text_view_all();

    return { href: toDrilldown(role.position), label, source };
  };

  const toDrilldown = (position: CrewPosition) => {
    const base =
      type === "movie"
        ? UrlBuilder.credits.movies(person.slug)
        : UrlBuilder.credits.shows(person.slug);

    return `${base}${buildParamString({ [`${type}s`]: position })}`;
  };
</script>

{#snippet item(entry: (typeof list)[number])}
  <CreditMediaItem
    mediaCredit={entry}
    source="credits"
    mode="standalone"
  />
{/snippet}

{#snippet empty()}
  {#if isLoading}
    <SkeletonList id="person-credits" variant={$defaultVariant} />
  {:else if $isFiltered}
    <NoFilterResultsPlaceholder />
  {/if}
{/snippet}

{#snippet filters()}
  <div class="trakt-person-credits-filters">
    {#if roleOptions.length > 1 && role}
      <div class="filters-group">
        <SegmentedSelect
          variant="selected-icon"
          style="pills"
          value={role.position}
          options={roleOptions}
          ariaLabel={m.dropdown_label_person_position()}
          onChange={selectRole}
        />
      </div>
      <span class="filters-divider" aria-hidden="true"></span>
    {/if}

    {#if typeOptions.length > 0}
      <div class="filters-group">
        <SegmentedSelect
          variant="selected-icon"
          style="pills"
          value={type}
          options={typeOptions}
          ariaLabel={m.label_person_credit_type()}
          onChange={selectType}
        />
      </div>
    {/if}
  </div>
{/snippet}

<SectionList
  id={{
    scope: "person-credits",
    key: `${person.slug}-${role?.position ?? "none"}-${type}`,
  }}
  items={list}
  title={m.list_title_credits()}
  drilldown={toDrilldownAction()}
  --height-list={mediaListHeightResolver($defaultVariant)}
  {item}
  {empty}
>
  {#snippet actions()}
    {@render filters()}
  {/snippet}
</SectionList>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-credits-filters {
    display: flex;
    align-items: center;
    gap: var(--ni-10);

    min-width: 0;

    /* Phone: the departments take a row, Movies and Shows the next. */
    @include for-tablet-sm-and-below {
      flex-direction: column;
      align-items: flex-start;

      width: 100%;

      .filters-divider {
        display: none;
      }
    }
  }

  /* A long run of departments scrolls inside its own row. */
  .filters-group {
    flex: none;
    max-width: 100%;

    overflow-x: auto;
    scrollbar-width: none;
  }

  .filters-divider {
    flex: none;

    width: var(--ni-1);
    height: var(--ni-20);

    background: color-mix(in srgb, var(--color-foreground) 12%, transparent);
  }
</style>
