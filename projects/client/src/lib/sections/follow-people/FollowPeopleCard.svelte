<script lang="ts">
  import PeopleIcon from "$lib/components/icons/PeopleIcon.svelte";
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

<div class="trakt-follow-people-card" class:is-following={isFollowing}>
  <Link
    href={UrlBuilder.lists.castAndCrew()}
    underline="none"
    label={isFollowing
      ? `${m.button_text_following()}: ${m.list_title_cast_crew()}`
      : m.text_follow_people_card_title()}
    onclick={() => track({ source: "follow-people-card" })}
  >
    <span class="follow-people-content" class:is-ready={isReady}>
      <span class="follow-people-faces">
        {#each faces as { person } (person.id)}
          <img src={person.headshot.url.thumb} alt="" />
        {:else}
          <PeopleIcon />
        {/each}
      </span>
      <span class="follow-people-labels">
        <span class="follow-label bold">{m.button_text_follow()}</span>
        <span class="following-label bold">{m.button_text_following()}</span>
      </span>
    </span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-follow-people-card {
    flex-shrink: 0;
    width: max-content;
    min-width: var(--ni-64);
    max-width: var(--ni-96);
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

  .follow-people-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xs);

    height: 100%;
    padding-inline: var(--ni-4);
    box-sizing: border-box;

    opacity: 0;
    transition: opacity var(--transition-increment) ease-in-out;

    &.is-ready {
      opacity: 1;
    }
  }

  .follow-people-faces {
    --size-face: var(--ni-40);

    display: flex;
    flex-direction: column;
    align-items: center;

    img {
      width: var(--size-face);
      height: var(--size-face);
      box-sizing: border-box;
      border-radius: 50%;
      border: var(--border-thickness-xs) solid var(--color-background);
      object-fit: cover;
      object-position: top;

      &:not(:first-child) {
        margin-block-start: calc(-1 * var(--ni-8));
      }
    }
  }

  .follow-people-labels {
    display: grid;
    justify-items: center;

    font-size: var(--font-size-text-small);
    line-height: 1.2;
    text-align: center;

    span {
      grid-area: 1 / 1;
    }
  }

  .is-following .follow-label,
  .trakt-follow-people-card:not(.is-following) .following-label {
    visibility: hidden;
  }
</style>
