<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { combineLatest, filter, map, scan, take } from "rxjs";
  import { keepShownPeople } from "./_internal/keepShownPeople";
  import PeopleLoadFailure from "./_internal/PeopleLoadFailure.svelte";
  import PersonSkeletonList from "./_internal/PersonSkeletonList.svelte";
  import FollowedPeopleGrid from "./FollowedPeopleGrid.svelte";
  import RecommendedPeopleList from "./RecommendedPeopleList.svelte";
  import { useFollowedPeople } from "./useFollowedPeople";

  const { people, isFollowingNobody, isLoading, isFailed, retry } =
    useFollowedPeople();

  // Only the first answer counts: a follow from the grid must not turn it into
  // a row under the pointer.
  const isSuggestedGrid = isFollowingNobody.pipe(take(1));

  const keptPeople = combineLatest([people, isLoading]).pipe(
    filter(([, $isLoading]) => !$isLoading),
    map(([$people]) => $people),
    scan(keepShownPeople, []),
  );
</script>

{#snippet nothing()}{/snippet}

{#if $isLoading || $isFailed}
  <SectionList
    id={{ scope: "followed-people-pending" }}
    items={[]}
    item={nothing}
    title={m.button_text_following()}
    --height-list="var(--height-person-list)"
  >
    {#snippet empty()}
      {#if $isLoading}
        <PersonSkeletonList />
      {:else}
        <PeopleLoadFailure
          message={m.list_placeholder_cast_crew_failed()}
          onretry={retry}
        />
      {/if}
    {/snippet}
  </SectionList>
{:else if ($keptPeople ?? []).length === 0}
  <p class="trakt-cast-crew-empty secondary">
    {m.list_placeholder_cast_crew_following()}
  </p>
{:else}
  <FollowedPeopleGrid people={$keptPeople} />
{/if}

{#if !$isLoading}
  <RecommendedPeopleList
    scope="cast-crew-suggested-people"
    title={m.list_title_cast_crew_suggested()}
    hasDrilldown={false}
    layout={$isSuggestedGrid ? "grid" : "row"}
  />
{/if}

<style>
  .trakt-cast-crew-empty {
    padding-inline: var(--layout-distance-side);
  }
</style>
