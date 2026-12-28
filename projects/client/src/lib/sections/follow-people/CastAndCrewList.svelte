<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import FollowedPersonItem from "./_internal/FollowedPersonItem.svelte";
  import PeopleLoadFailure from "./_internal/PeopleLoadFailure.svelte";
  import PersonSkeletonList from "./_internal/PersonSkeletonList.svelte";
  import RecommendedPeopleList from "./RecommendedPeopleList.svelte";
  import { useFollowedPeople } from "./useFollowedPeople";

  const { people, isLoading, isFailed, retry } = useFollowedPeople();

  const followsNobody = $derived(
    !$isLoading && !$isFailed && $people.length === 0,
  );
  let isShowingSuggestions = $state(false);

  $effect(() => {
    if (followsNobody) isShowingSuggestions = true;
  });
</script>

<div class="trakt-cast-and-crew-list">
  {#if isShowingSuggestions}
    <RecommendedPeopleList
      scope="profile-suggested-people"
      title={m.list_title_cast_crew()}
    />
  {:else}
    <SectionList
      id={{ scope: "followed-people-list" }}
      items={$isLoading ? [] : $people}
      title={m.list_title_cast_crew()}
      drilldown={{
        href: UrlBuilder.lists.castAndCrew(),
        label: m.button_label_view_all_cast_crew(),
        source: { id: "followed-people" },
        mode: "always",
      }}
      --height-list="var(--height-followed-people-list)"
    >
      {#snippet item(followed)}
        <FollowedPersonItem {followed} source="followed-people" />
      {/snippet}

      {#snippet empty()}
        {#if $isLoading}
          <PersonSkeletonList variant="face" />
        {:else if $isFailed}
          <PeopleLoadFailure
            message={m.list_placeholder_cast_crew_failed()}
            onretry={retry}
          />
        {/if}
      {/snippet}
    </SectionList>
  {/if}
</div>

<style>
  .trakt-cast-and-crew-list {
    --width-followed-person: var(--ni-96);
    --height-followed-people-list: calc(
      var(--ni-120) + var(--layout-scrollbar-width)
    );

    display: contents;
  }
</style>
