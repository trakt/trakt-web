<script lang="ts">
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { RecommendedPerson } from "$lib/requests/models/RecommendedPeople";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import PeopleGrid from "./_internal/PeopleGrid.svelte";
  import PeopleLoadFailure from "./_internal/PeopleLoadFailure.svelte";
  import PersonSkeletonList from "./_internal/PersonSkeletonList.svelte";
  import PersonFollowCard from "./PersonFollowCard.svelte";
  import { useRecommendedPeople } from "./useRecommendedPeople";

  const {
    scope,
    title,
    subtitle,
    hasDrilldown = true,
    layout = "row",
  }: {
    scope: string;
    title: string;
    subtitle?: string;
    hasDrilldown?: boolean;
    layout?: "row" | "grid";
  } = $props();

  const {
    recommended,
    hiddenIds,
    isLoading,
    isFailed,
    keepShown,
    setHidden,
    retry,
  } = $derived(useRecommendedPeople({ source: scope }));

  const isPopular = $derived($recommended.source === "popular");

  const listTitle = $derived(
    isPopular ? m.list_title_cast_crew_popular() : title,
  );

  const metaInfo = $derived.by(() => {
    if (isPopular) return popularHint;
    return subtitle ? subtitleInfo : undefined;
  });

  const ROLE_POSITIONS = {
    acting: "acting",
    directing: "directing",
    making: "created by",
  } as const;

  const toSubtitle = ({ role, watchedCount: count }: RecommendedPerson) => {
    if (count === 0) return toTranslatedPosition(ROLE_POSITIONS[role]);

    return count === 1
      ? m.text_person_watched_titles_one({ count })
      : m.text_person_watched_titles_other({ count });
  };
</script>

{#snippet subtitleInfo()}
  <ListMetaInfo text={subtitle} />
{/snippet}

{#snippet popularHint()}
  <p class="secondary small">{m.text_cast_crew_popular_hint()}</p>
{/snippet}

{#snippet personItem(entry: RecommendedPerson)}
  <PersonFollowCard
    person={entry.person}
    subtitle={toSubtitle(entry)}
    source={scope}
    isHidden={$hiddenIds.has(entry.person.id)}
    onfollow={keepShown}
    onhide={() => setHidden(entry.person, true)}
    onundo={() => setHidden(entry.person, false)}
  />
{/snippet}

{#snippet loadFailure()}
  <PeopleLoadFailure
    message={m.list_placeholder_cast_crew_suggestions_failed()}
    onretry={retry}
  />
{/snippet}

{#snippet gridSkeleton()}
  <PersonSkeletonList variant="grid" />
{/snippet}

{#if layout === "grid"}
  <PeopleGrid>
    <GridList
      id={scope}
      items={$recommended.people}
      title={listTitle}
      {metaInfo}
      item={personItem}
      leadingItem={$isLoading ? gridSkeleton : undefined}
      empty={$isFailed ? loadFailure : undefined}
      --width-item="var(--width-override-card, var(--width-person-card))"
    />
  </PeopleGrid>
{:else}
  <SectionList
    id={{ scope }}
    items={$recommended.people}
    title={listTitle}
    {metaInfo}
    drilldown={hasDrilldown
      ? {
          href: UrlBuilder.lists.castAndCrew(),
          label: m.button_label_view_all_cast_crew(),
          source: { id: scope },
          mode: "always",
        }
      : undefined}
    item={personItem}
    --height-list="var(--height-person-list)"
  >
    {#snippet empty()}
      {#if $isLoading}
        <PersonSkeletonList />
      {:else if $isFailed}
        {@render loadFailure()}
      {/if}
    {/snippet}
  </SectionList>
{/if}
