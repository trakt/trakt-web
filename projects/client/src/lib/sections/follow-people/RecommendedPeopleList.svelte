<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { RecommendedPerson } from "$lib/requests/models/RecommendedPeople";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import PeopleLoadFailure from "./_internal/PeopleLoadFailure.svelte";
  import PersonSkeletonList from "./_internal/PersonSkeletonList.svelte";
  import PersonFollowCard from "./PersonFollowCard.svelte";
  import { useRecommendedPeople } from "./useRecommendedPeople";

  const {
    scope,
    title,
    isPersonalOnly = false,
    hasDrilldown = true,
  }: {
    scope: string;
    title: string;
    isPersonalOnly?: boolean;
    hasDrilldown?: boolean;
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
  const isShown = $derived(!isPersonalOnly || (!isPopular && !$isFailed));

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

{#snippet popularHint()}
  <p class="secondary small">{m.text_cast_crew_popular_hint()}</p>
{/snippet}

{#if isShown}
  <SectionList
    id={{ scope }}
    items={$recommended.people}
    title={isPopular ? m.list_title_cast_crew_popular() : title}
    metaInfo={isPopular ? popularHint : undefined}
    drilldown={hasDrilldown
      ? {
          href: UrlBuilder.lists.castAndCrew(),
          label: m.button_label_view_all_cast_crew(),
          source: { id: scope },
          mode: "always",
        }
      : undefined}
    --height-list="var(--height-person-list)"
  >
    {#snippet item(entry)}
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

    {#snippet empty()}
      {#if $isLoading}
        <PersonSkeletonList />
      {:else if $isFailed}
        <PeopleLoadFailure
          message={m.list_placeholder_cast_crew_suggestions_failed()}
          onretry={retry}
        />
      {/if}
    {/snippet}
  </SectionList>
{/if}
