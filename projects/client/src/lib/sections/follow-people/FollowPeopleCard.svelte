<script lang="ts">
  import PortraitCard from "$lib/components/media/card/PortraitCard.svelte";
  import PeopleIcon from "$lib/components/icons/PeopleIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useQuery } from "$lib/features/query/useQuery";
  import { recommendedPeopleQuery } from "$lib/requests/queries/recommendations/recommendedPeopleQuery";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  const FACE_COUNT = 3;

  const { track } = useTrack(AnalyticsEvent.Drilldown);
  const suggestions = useQuery(recommendedPeopleQuery());

  const faces = $derived(
    ($suggestions.data?.people ?? []).slice(0, FACE_COUNT),
  );
</script>

<PortraitCard>
  <div class="trakt-follow-people-card">
    <Link
      href={UrlBuilder.lists.castAndCrew()}
      underline="none"
      onclick={() => track({ source: "follow-people-card" })}
    >
      <span class="follow-people-content">
        <span class="follow-people-faces" aria-hidden="true">
          {#each faces as { person } (person.id)}
            <img src={person.headshot.url.thumb} alt="" />
          {:else}
            {#if !$suggestions.isPending}
              <PeopleIcon />
            {/if}
          {/each}
        </span>
        <span class="follow-people-title bold">
          {m.text_follow_people_card_title()}
        </span>
        <span class="follow-people-hint secondary">
          {m.text_follow_people_card_hint()}
        </span>
      </span>
    </Link>
  </div>
</PortraitCard>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-follow-people-card {
    border-radius: var(--border-radius-m);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs) var(--color-border);
    transition: background-color var(--transition-increment) ease-in-out;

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

    height: var(--height-override-card-cover, var(--height-card-cover));
    padding: var(--ni-8);
    box-sizing: border-box;
    overflow: hidden;

    text-align: center;
  }

  .follow-people-faces {
    --size-face: var(--ni-44);

    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--size-face);
    margin-bottom: var(--ni-4);

    img {
      width: var(--size-face);
      height: var(--size-face);
      box-sizing: border-box;
      border-radius: 50%;
      border: var(--border-thickness-xs) solid var(--color-background);
      object-fit: cover;
      object-position: top;

      &:not(:first-child) {
        margin-inline-start: calc(-1 * var(--ni-14));
      }
    }
  }

  .follow-people-title {
    font-size: var(--font-size-text);
    text-wrap: balance;
  }

  .follow-people-hint {
    font-size: var(--font-size-text-small);
    text-wrap: balance;
  }
</style>
