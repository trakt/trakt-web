<script lang="ts">
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import FlipCard from "$lib/components/card/FlipCard.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import PersonCard from "$lib/components/people/card/PersonCard.svelte";
  import * as m from "$lib/features/i18n/messages";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import { useCreditSpoiler } from "$lib/features/spoilers/useCreditSpoiler.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { CastMember } from "$lib/requests/models/MediaCrew";
  import type { PersonAwardWin } from "$lib/sections/summary/components/awards/models/PersonAwardWin.ts";
  import PersonAwardTag from "$lib/sections/summary/components/awards/PersonAwardTag.svelte";
  import { useCastFace } from "$lib/sections/lists/stores/useCastFace.ts";
  import { PORTRAIT_CONTEXT_PARAM } from "$lib/sections/summary/constants.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  type CastMemberCardProps = {
    castMember: CastMember;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    awardWin?: PersonAwardWin;
    /** How long this card waits before it turns, so a swap ripples along. */
    flipDelayMs?: number;
  };

  const {
    castMember,
    type,
    spoiler,
    awardWin,
    flipDelayMs = 0,
  }: CastMemberCardProps = $props();

  const { isSpoilerHidden } = $derived(useCreditSpoiler(spoiler));

  const { face, isPrimed } = useCastFace();
  const portrait = $derived(castMember.portrait);
  const isActor = $derived(!portrait || $face === "actor");
  /*
    Read guarded: a title found to have no renders drops the portrait from a
    card already on screen.
  */
  const portraitSrc = $derived(
    portrait?.url.thumb ?? castMember.headshot.url.thumb,
  );

  /* The person page opens on the face the card showed. */
  const params = $derived({
    [`${type}s`]: "acting" as const,
    [PORTRAIT_CONTEXT_PARAM]: isActor ? undefined : portrait?.of,
  });
</script>

{#snippet cover(src: string)}
  <CardCover
    title={castMember.name}
    {src}
    alt={`${m.image_alt_person_headshot({ person: castMember.name })}`}
    {tag}
  />
{/snippet}

{#snippet tag()}
  <div class="cast-cover-tags">
    {#if awardWin}
      <PersonAwardTag win={awardWin} />
    {/if}
    {#if type === "show" && castMember.episodeCount}
      <SpoilerBlur {isSpoilerHidden} focusable={false}>
        <EpisodeCountTag
          count={castMember.episodeCount}
          i18n={TagIntlProvider}
          type="tag"
        />
      </SpoilerBlur>
    {/if}
  </div>
{/snippet}

<div class="trakt-cast-member-item">
  <PersonCard>
    <Link focusable={false} href={UrlBuilder.people(castMember.key, params)}>
      {#if portrait}
        <div
          class="cast-cover-flip"
          data-cast-key={castMember.key}
          style:--flip-card-delay={`${flipDelayMs}ms`}
        >
          <FlipCard isFlipped={isActor}>
            {#snippet front()}
              {#if !isActor || $isPrimed}
                {@render cover(portraitSrc)}
              {/if}
            {/snippet}
            {#snippet back()}
              {#if isActor || $isPrimed}
                {@render cover(castMember.headshot.url.thumb)}
              {/if}
            {/snippet}
          </FlipCard>
        </div>
      {:else}
        {@render cover(castMember.headshot.url.thumb)}
      {/if}
    </Link>
    <CardFooter>
      <p class="trakt-card-title trakt-cast-name" title={castMember.name}>
        {castMember.name}
      </p>
      <p
        class="trakt-card-subtitle trakt-cast-name"
        title={castMember.characterName}
      >
        {castMember.characterName}
      </p>
    </CardFooter>
  </PersonCard>
</div>

<style lang="scss">
  .trakt-cast-member-item {
    display: contents;

    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
  }

  .cast-cover-flip {
    --border-radius-flip-card: var(--border-radius-m);
  }

  /* An award and the episode count share the cover's tag corner. */
  .cast-cover-tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-micro);
  }

  .trakt-cast-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
