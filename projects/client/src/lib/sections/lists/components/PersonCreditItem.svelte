<script lang="ts">
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import PersonCard from "$lib/components/people/card/PersonCard.svelte";
  import * as m from "$lib/features/i18n/messages";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import { useCreditSpoiler } from "$lib/features/spoilers/useCreditSpoiler.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { CrewPositions } from "$lib/requests/models/CrewPosition.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { PersonCredit } from "$lib/sections/lists/models/PersonCredit.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  type PersonCreditItemProps = {
    credit: PersonCredit;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
  };

  const { credit, type, spoiler }: PersonCreditItemProps = $props();

  const { isSpoilerHidden } = $derived(useCreditSpoiler(spoiler));

  const positions = $derived<CrewPositions>(
    type === "movie" ? { movies: credit.position } : { shows: credit.position },
  );
</script>

{#snippet tag()}
  {#if type === "show" && credit.episodeCount}
    <SpoilerBlur {isSpoilerHidden} focusable={false}>
      <EpisodeCountTag
        count={credit.episodeCount}
        i18n={TagIntlProvider}
        type="tag"
      />
    </SpoilerBlur>
  {/if}
{/snippet}

<div class="trakt-person-credit-item">
  <PersonCard>
    <Link focusable={false} href={UrlBuilder.people(credit.key, positions)}>
      <CardCover
        title={credit.name}
        src={credit.headshotUrl}
        alt={`${m.image_alt_person_headshot({ person: credit.name })}`}
        {tag}
      />
    </Link>
    <CardFooter>
      <p class="trakt-card-title trakt-person-credit-text" title={credit.name}>
        {credit.name}
      </p>
      <p
        class="trakt-card-subtitle trakt-person-credit-text"
        title={credit.subtitle}
      >
        {credit.subtitle}
      </p>
    </CardFooter>
  </PersonCard>
</div>

<style lang="scss">
  .trakt-person-credit-item {
    display: contents;

    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
  }

  .trakt-person-credit-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
