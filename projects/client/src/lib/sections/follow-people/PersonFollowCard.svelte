<script lang="ts">
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import PersonCard from "$lib/components/people/card/PersonCard.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import FollowPersonCoverButton from "./FollowPersonCoverButton.svelte";
  import HidePersonButton from "./_internal/HidePersonButton.svelte";

  const {
    person,
    subtitle,
    source,
    isHidden = false,
    onfollow,
    onhide,
    onundo,
  }: {
    person: PersonSummary;
    subtitle: string;
    source: string;
    isHidden?: boolean;
    onfollow?: () => void;
    onhide?: () => void;
    onundo?: () => void;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);
</script>

<PersonCard>
  <div class="trakt-person-follow-cover">
    {#if isHidden}
      <div class="trakt-person-follow-hidden">
        <p class="secondary small">{m.text_person_hidden()}</p>
        <button
          type="button"
          aria-label={m.button_label_unhide_person({ name: person.name })}
          onclick={onundo}
        >
          <span class="bold">{m.button_text_undo()}</span>
        </button>
      </div>
    {:else}
      <Link
        focusable={false}
        href={UrlBuilder.people(person.slug)}
        onclick={() => track({ source, type: "person" })}
      >
        <CardCover
          title={person.name}
          src={person.headshot.url.thumb}
          fallback={MEDIA_POSTER_PLACEHOLDER}
          alt={m.image_alt_person_headshot({ person: person.name })}
        />
      </Link>
      {#if onhide}
        <HidePersonButton name={person.name} onclick={onhide} />
      {/if}
      <FollowPersonCoverButton {person} {source} onchange={onfollow} />
    {/if}
  </div>
  <CardFooter>
    <p class="trakt-card-title ellipsis" title={person.name}>{person.name}</p>
    <p class="trakt-card-subtitle ellipsis">
      {isHidden ? m.text_person_not_interested() : subtitle}
    </p>
  </CardFooter>
</PersonCard>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-follow-cover {
    position: relative;

    &:has(:global([aria-pressed="true"])) :global([data-placement="top"]) {
      display: none;
    }
  }

  .trakt-person-follow-hidden {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-s);

    height: var(--height-override-card-cover, var(--height-card-cover));
    border-radius: var(--border-radius-m);
    background: color-mix(in srgb, var(--color-text-primary) 6%, transparent);

    button {
      all: unset;

      position: relative;
      display: inline-flex;
      align-items: center;
      height: var(--ni-28);
      padding: 0 var(--ni-12);
      border-radius: var(--border-radius-pill);
      box-shadow: inset 0 0 0 var(--border-thickness-xxs) var(--color-border);
      cursor: pointer;

      &::after {
        content: "";
        position: absolute;
        inset: calc(-1 * var(--ni-8));
      }

      span {
        font-size: var(--font-size-text-small);
      }

      @include for-mouse {
        &:hover {
          background: color-mix(
            in srgb,
            var(--color-text-primary) 8%,
            transparent
          );
        }
      }

      &:focus-visible {
        outline: var(--border-thickness-xs) solid var(--color-text-emphasis);
        outline-offset: var(--ni-2);
      }
    }
  }
</style>
