<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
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

{#snippet followingInfo()}
  <ListMetaInfo text={m.button_text_following()} />
{/snippet}

{#if isShowingSuggestions}
  <RecommendedPeopleList
    scope="profile-suggested-people"
    title={m.list_title_cast_crew()}
    subtitle={m.list_title_cast_crew_suggested()}
  />
{:else}
  <div class="trakt-cast-and-crew-list">
    <SectionList
      id={{ scope: "followed-people-list" }}
      items={$isLoading ? [] : $people}
      title={m.list_title_cast_crew()}
      metaInfo={$people.length > 0 ? followingInfo : undefined}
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
  </div>
{/if}

<style>
  .trakt-cast-and-crew-list {
    /* Same geometry as the Social row below, so the avatars line up. */
    --width-followed-person: var(--width-profile-item);
    --size-followed-person-photo: calc(var(--width-profile-item) * 0.8);
    --height-followed-people-list: calc(
      var(--size-followed-person-photo) + var(--ni-56) +
        var(--layout-scrollbar-width)
    );

    display: contents;

    :global(.trakt-list-item-container) {
      gap: var(--ni-0);
    }
  }
</style>
