<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import { isMaxDate } from "$lib/utils/date/isMaxDate";
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { FollowedPersonWithTitle } from "./sortByNextTitle";

  const {
    followed,
    source,
  }: { followed: FollowedPersonWithTitle; source: string } = $props();

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);

  const person = $derived(followed.person);
  const nextTitle = $derived(followed.nextTitle?.media);

  const status = $derived.by(() => {
    if (nextTitle == null) {
      return person.knownFor ? toTranslatedPosition(person.knownFor) : "";
    }

    return isMaxDate(nextTitle.airDate)
      ? m.text_person_no_date_yet()
      : TagIntlProvider.toReleaseEstimate(nextTitle.airDate);
  });
</script>

<div class="trakt-followed-person" title={nextTitle?.title}>
  <Link
    href={UrlBuilder.people(person.slug)}
    onclick={() => track({ source, type: "person" })}
  >
    <div class="followed-person-photo">
      <CrossOriginImage
        src={person.headshot.url.thumb}
        fallback={MEDIA_POSTER_PLACEHOLDER}
        alt=""
      />
    </div>
    <p class="followed-person-name small ellipsis">{person.name}</p>
    <p class="followed-person-status secondary small ellipsis">{status}</p>
  </Link>
</div>

<style>
  .trakt-followed-person {
    flex-shrink: 0;
    width: var(--width-followed-person);
    padding-top: var(--ni-10);

    :global(.trakt-link) {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      text-decoration: none;
    }
  }

  .followed-person-photo {
    width: var(--size-followed-person-photo);
    height: var(--size-followed-person-photo);
    padding: var(--ni-2);
    border: var(--ni-2) solid var(--purple-500);
    border-radius: 50%;
    box-sizing: border-box;

    :global(img) {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      object-position: top;
    }
  }

  .followed-person-name {
    max-width: 100%;
    margin-top: var(--gap-xs);
    font-weight: 600;
  }

  .trakt-followed-person .followed-person-status {
    color: var(--color-text-secondary);
    max-width: 100%;
    margin-top: var(--ni-2);
  }
</style>
