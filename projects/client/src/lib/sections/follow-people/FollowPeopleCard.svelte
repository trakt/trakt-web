<script lang="ts">
  import PlusIcon from "$lib/components/icons/PlusIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useQuery } from "$lib/features/query/useQuery";
  import { followedPeopleQuery } from "$lib/requests/queries/people/followedPeopleQuery";
  import { recommendedPeopleQuery } from "$lib/requests/queries/recommendations/recommendedPeopleQuery";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  const FACE_COUNT = 4;

  const { track } = useTrack(AnalyticsEvent.Drilldown);
  const followed = useQuery(followedPeopleQuery());
  const suggestions = useQuery(recommendedPeopleQuery());

  const isWaiting = (query: { isPending: boolean; failureCount: number }) =>
    query.isPending && query.failureCount === 0;

  const isFollowing = $derived(($followed.data ?? []).length > 0);
  const isReady = $derived(
    !isWaiting($followed) && (isFollowing || !isWaiting($suggestions)),
  );
  const people = $derived(
    isFollowing ? $followed.data : $suggestions.data?.people,
  );
  const faces = $derived((people ?? []).slice(0, FACE_COUNT));
</script>

<div class="trakt-follow-people-card">
  <Link
    href={UrlBuilder.lists.castAndCrew()}
    underline="none"
    label={isFollowing
      ? `${m.button_text_following()}: ${m.list_title_cast_crew()}`
      : m.text_follow_people_card_title()}
    onclick={() => track({ source: "follow-people-card" })}
  >
    <span class="follow-people-faces" class:is-ready={isReady}>
      {#each faces as { person } (person.id)}
        <img src={person.headshot.url.thumb} alt="" />
      {/each}
      <span class="follow-people-add"><PlusIcon /></span>
    </span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-follow-people-card {
    flex-shrink: 0;
    width: var(--ni-72);
    height: var(--height-override-card-cover, var(--height-portrait-card-cover));
    box-sizing: border-box;

    border-radius: var(--border-radius-m);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs) var(--color-border);
    transition: background-color var(--transition-increment) ease-in-out;

    :global(.trakt-link) {
      display: block;
      height: 100%;
    }

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-text-primary) 6%,
          transparent
        );
      }
    }

    &:has(:focus-visible) {
      outline: var(--border-thickness-xs) solid var(--color-text-emphasis);
      outline-offset: calc(-1 * var(--border-thickness-xs));
    }
  }

  .follow-people-faces {
    --size-face: var(--ni-40);

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    height: 100%;

    opacity: 0;
    transition: opacity var(--transition-increment) ease-in-out;

    &.is-ready {
      opacity: 1;
    }

    img,
    .follow-people-add {
      flex-shrink: 0;
      width: var(--size-face);
      height: var(--size-face);
      box-sizing: border-box;
      border-radius: 50%;
      border: var(--border-thickness-xs) solid var(--color-background);

      &:not(:first-child) {
        margin-block-start: calc(-1 * var(--ni-8));
      }
    }

    img {
      object-fit: cover;
      object-position: top;
    }
  }

  .follow-people-add {
    display: grid;
    place-items: center;

    color: var(--color-text-primary);
    background-color: var(--color-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xs)
      var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }
</style>
