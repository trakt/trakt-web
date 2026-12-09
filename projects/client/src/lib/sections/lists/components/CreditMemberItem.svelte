<script lang="ts">
  import MoreButton from "$lib/components/buttons/more/MoreButton.svelte";
  import { MoreButtonIntlProvider } from "$lib/components/buttons/more/MoreButtonIntlProvider";
  import Card from "$lib/components/card/Card.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import { useCreditSpoiler } from "$lib/features/spoilers/useCreditSpoiler.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { CreditMember } from "$lib/sections/lists/models/CreditMember";
  import type { PersonAwardWin } from "$lib/sections/summary/components/awards/models/PersonAwardWin.ts";
  import PersonAwardTag from "$lib/sections/summary/components/awards/PersonAwardTag.svelte";
  import { PORTRAIT_CONTEXT_PARAM } from "$lib/sections/summary/constants.ts";
  import { PLACEHOLDERS } from "$lib/utils/assets";
  import { toInitials } from "$lib/utils/string/toInitials.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  type CreditMemberItemProps = {
    member: CreditMember;
    type?: ExtendedMediaType;
    // card: the shipped card with its expandable roles. row: one light line
    // per person - round headshot, name over role, a caret - for a list that
    // already sits on a surface.
    variant?: "card" | "row";
    spoiler?: ExtendedMediaStoreProps;
    awardWin?: PersonAwardWin;
  };

  const {
    member,
    type,
    variant = "card",
    spoiler,
    awardWin,
  }: CreditMemberItemProps = $props();
  const maxDescriptionItems = 1;
  const { isSpoilerHidden } = $derived(useCreditSpoiler(spoiler));

  let isDescriptionExpanded = $state(false);

  const episodeCount = $derived(
    type === "show" ? member.episodeCount : undefined,
  );
  let missingHeadshotUrl = $state<string>();
  const headshotUrl = $derived.by(() => {
    const url = member.headshot?.url.thumb;
    if (!url || PLACEHOLDERS.includes(url)) return undefined;
    return url === missingHeadshotUrl ? undefined : url;
  });
  const cardHeight = $derived(
    headshotUrl ? "var(--height-summary-card-compact)" : "fit-content",
  );
  const personHref = $derived(
    UrlBuilder.people(member.key, {
      ...member.positions,
      [PORTRAIT_CONTEXT_PARAM]: member.portraitOf,
    }),
  );
  const descriptionItems = $derived(member.descriptionItems ?? []);
  const hasCollapsableDescription = $derived(
    descriptionItems.length > maxDescriptionItems,
  );
  const visibleDescriptionItems = $derived(
    isDescriptionExpanded
      ? descriptionItems
      : descriptionItems.slice(0, maxDescriptionItems),
  );
  const omittedDescriptionCount = $derived(
    Math.max(descriptionItems.length - maxDescriptionItems, 0),
  );
</script>

{#snippet avatar()}
  {#if headshotUrl}
    <div class="credit-member-avatar">
      <CrossOriginImage
        src={headshotUrl}
        onmissing={() => (missingHeadshotUrl = headshotUrl)}
        alt={`${m.image_alt_person_headshot({ person: member.name })}`}
      />
    </div>
  {/if}
{/snippet}

{#snippet tags()}
  {#if episodeCount != null || awardWin}
    <div class="credit-member-tags">
      {#if awardWin}
        <PersonAwardTag win={awardWin} variant="inline" />
      {/if}
      {#if episodeCount != null}
        <SpoilerBlur {isSpoilerHidden}>
          <EpisodeCountTag
            count={episodeCount}
            i18n={TagIntlProvider}
            type="tag"
          />
        </SpoilerBlur>
      {/if}
    </div>
  {/if}
{/snippet}

{#snippet plainDetails()}
  <div class="credit-member-details">
    <p class="trakt-card-title bold ellipsis" title={member.name}>
      {member.name}
    </p>
    {#if member.description}
      <p
        class="trakt-card-subtitle trakt-credit-member-description secondary"
      >
        {member.description}
      </p>
    {/if}
    {@render tags()}
  </div>
{/snippet}

{#snippet collapsableDetails()}
  <div class="credit-member-details">
    <Link href={personHref} color="inherit">
      <p class="trakt-card-title bold ellipsis" title={member.name}>
        {member.name}
      </p>
    </Link>
    <div class="trakt-card-subtitle trakt-credit-member-description secondary">
      {#each visibleDescriptionItems as description, index (`${description}-${index}`)}
        <div class="credit-member-description-row">
          <p class="credit-member-description-text">
            {description}
          </p>

          {#if index === maxDescriptionItems - 1}
            <MoreButton
              i18n={MoreButtonIntlProvider}
              label={m.button_label_expand_category({
                category: m.translated_value_job_characters(),
              })}
              count={omittedDescriptionCount}
              onExpand={() => (isDescriptionExpanded = true)}
              onCollapse={() => (isDescriptionExpanded = false)}
            />
          {/if}
        </div>
      {/each}
    </div>
    {@render tags()}
  </div>
{/snippet}

{#if variant === "row"}
  <div class="trakt-credit-member-item" role="listitem" data-variant="row">
    <Link href={personHref} color="inherit">
      <div class="credit-member-row">
        {#if headshotUrl}
          <div class="credit-member-row-avatar">
            <CrossOriginImage
              src={headshotUrl}
              alt={m.image_alt_person_headshot({ person: member.name })}
            />
          </div>
        {:else}
          <span class="credit-member-row-initials" aria-hidden="true">
            {toInitials(member.name)}
          </span>
        {/if}

        <div class="credit-member-row-text">
          <p class="bold ellipsis">{member.name}</p>
          {#if member.description}
            <p class="small secondary ellipsis">{member.description}</p>
          {/if}
        </div>

        <CaretRightIcon />
      </div>
    </Link>
  </div>
{:else}
<div class="trakt-credit-member-item" role="listitem">
  <Card
    classList="trakt-credit-member-card"
    eager
    --height-card={cardHeight}
    --width-card="100%"
  >
    {#if hasCollapsableDescription}
      <div
        class="credit-member-card-content"
        data-has-headshot={Boolean(headshotUrl)}
      >
        {#if headshotUrl}
          <Link
            href={personHref}
            color="inherit"
            focusable={false}
            label={member.name}
          >
            {@render avatar()}
          </Link>
        {/if}

        {@render collapsableDetails()}
      </div>
    {:else}
      <Link href={personHref} color="inherit">
        <div
          class="credit-member-card-content"
          data-has-headshot={Boolean(headshotUrl)}
        >
          {@render avatar()}
          {@render plainDetails()}
        </div>
      </Link>
    {/if}
  </Card>
</div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-credit-member-item {
    width: 100%;
  }

  :global(.trakt-credit-member-card) {
    min-width: 0;
    width: 100%;

    :global(.trakt-card-content),
    :global(.trakt-card-content > .trakt-link) {
      display: flex;
      width: 100%;
      height: auto;
      text-decoration: none;
    }

    :global(.trakt-link) {
      text-decoration: none;
    }

    @include for-mouse() {
      :global(.trakt-link:hover .trakt-card-title) {
        text-decoration: underline;
        text-underline-offset: var(--ni-2);
        text-decoration-thickness: var(--ni-2);
        text-decoration-color: var(--color-link-active);
      }
    }
  }

  .credit-member-card-content {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: var(--gap-s);

    width: 100%;
    min-width: 0;
    min-height: var(--height-summary-card-compact);
    padding: var(--ni-4) var(--ni-12) var(--ni-4) var(--ni-4);
    box-sizing: border-box;
  }

  .credit-member-card-content[data-has-headshot="false"] {
    grid-template-columns: minmax(0, 1fr);
    min-height: var(--ni-64);
    padding: var(--ni-12);
  }

  .credit-member-avatar {
    width: var(--width-summary-card-cover-compact);
    height: var(--height-summary-card-cover-compact);

    flex-shrink: 0;
    overflow: hidden;

    border-radius: var(--border-radius-m);
    background-color: var(--color-card-background);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
    }
  }

  .credit-member-details {
    min-width: 0;
    padding: var(--ni-8) 0;

    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);
  }

  .credit-member-card-content[data-has-headshot="false"]
    .credit-member-details {
    padding: 0;
  }

  .credit-member-tags {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    margin-top: var(--ni-2);

    :global(.trakt-tag) {
      height: var(--ni-20);
      box-sizing: border-box;
    }
  }

  .trakt-card-title,
  .trakt-card-subtitle {
    margin: 0;
  }

  .trakt-card-title {
    color: var(--color-text-primary);
  }

  .trakt-card-subtitle {
    color: var(--color-text-secondary);
  }

  .trakt-credit-member-description {
    color: var(--color-text-secondary);
    overflow-wrap: anywhere;
    padding-inline-end: 0;
    white-space: normal;
    word-break: break-word;
  }

  .credit-member-description-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    column-gap: var(--gap-xxs);
    width: 100%;

    :global(.trakt-button) {
      justify-self: end;
      transform-origin: right center;

      &:dir(rtl) {
        transform-origin: left center;
      }
    }
  }

  .credit-member-description-text {
    min-width: 0;
    margin: 0;
  }

  :global(.trakt-credit-member-card .trakt-link .trakt-credit-member-description) {
    color: var(--color-text-secondary);
  }

  /* The row bleeds into the gutter so its hover wash frames the text, which
     stays flush with the list's edges. */
  .trakt-credit-member-item[data-variant="row"] {
    width: auto;
    margin-inline: calc(-1 * var(--gap-xs));

    :global(.trakt-link) {
      display: block;
      border-radius: var(--border-radius-m);
      color: inherit;
      text-decoration: none;
      transition: background-color var(--transition-increment) ease-in-out;
    }

    @include for-mouse() {
      :global(.trakt-link:hover) {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 4%,
          transparent
        );
      }
    }
  }

  .credit-member-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    min-height: var(--ni-60);
    padding-inline: var(--gap-xs);
    box-sizing: border-box;

    > :global(svg) {
      flex-shrink: 0;
      width: var(--ni-14);
      height: var(--ni-14);
      color: var(--color-text-secondary);
    }
  }

  .credit-member-row-avatar,
  .credit-member-row-initials {
    flex-shrink: 0;
    width: var(--ni-44);
    height: var(--ni-44);
    border-radius: 50%;
    overflow: hidden;
  }

  .credit-member-row-avatar {
    background-color: var(--color-card-background);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: 50% 20%;
    }
  }

  .credit-member-row-initials {
    display: flex;
    align-items: center;
    justify-content: center;

    background: color-mix(in srgb, var(--color-foreground) 6%, transparent);
    color: var(--color-text-secondary);
    font-weight: 600;
  }

  .credit-member-row-text {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-1);

    p {
      margin: 0;
    }
  }
</style>
