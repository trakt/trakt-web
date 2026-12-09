<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { useFavoritesList } from "$lib/sections/lists/stores/useFavoritesList.ts";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import ProfileStatColumn from "./ProfileStatColumn.svelte";

  const NEW_FAVES_COUNT = 3;

  const { slug }: { slug: string } = $props();

  // The favorites endpoint sorts by date added, newest first, by default.
  const { list, isLoading } = $derived(
    useFavoritesList({ slug, limit: NEW_FAVES_COUNT }),
  );

  const { buildNewFavesDrawerLink } = profileDrawerNavigation();
  const link = $derived(buildNewFavesDrawerLink());

  const faves = $derived(
    $list.slice(0, NEW_FAVES_COUNT).map((entry) => ({
      key: entry.key,
      title: entry.item.title,
      poster: entry.item.poster.url.thumb,
      href: buildNewFavesDrawerLink(entry.key).href,
    })),
  );
</script>

{#if $isLoading || faves.length > 0}
  <ProfileStatColumn title={m.text_new_faves()} href={link.href}>
    <div class="trakt-new-faves-posters" aria-busy={$isLoading}>
      {#if $isLoading}
        {#each Array.from({ length: NEW_FAVES_COUNT }) as _, index (index)}
          <span class="new-fave-poster is-placeholder"></span>
        {/each}
      {:else}
        {#each faves as fave (fave.key)}
          <Tooltip content={fave.title} variant="compact">
            <Link
              href={fave.href}
              label={fave.title}
              noscroll
              replacestate
              color="inherit"
            >
              <span class="new-fave-poster">
                <CrossOriginImage src={fave.poster} alt="" loading="eager" />
              </span>
            </Link>
          </Tooltip>
        {/each}
      {/if}
    </div>
  </ProfileStatColumn>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-new-faves-posters {
    --poster-width: calc(var(--ni-44) + var(--ni-2));
    --poster-gap: var(--ni-8);

    display: flex;
    gap: var(--poster-gap);

    @include for-tablet-sm-and-below {
      --poster-width: calc(var(--ni-32) + var(--ni-2));
      --poster-gap: var(--ni-6);
    }
  }

  .new-fave-poster {
    display: block;
    flex: none;

    inline-size: var(--poster-width);
    aspect-ratio: 2 / 3;

    border-radius: var(--border-radius-s);
    overflow: hidden;

    background: color-mix(in srgb, var(--color-foreground) 8%, transparent);
    box-shadow:
      0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 10%, transparent),
      0 var(--ni-6) var(--ni-16)
        color-mix(in srgb, var(--shade-1000) 40%, transparent);

    transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);

    :global(img) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }


    @include for-mouse {
      &:not(.is-placeholder):hover {
        transform: translateY(calc(-1 * var(--ni-3)));
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .new-fave-poster {
      transition: none;
    }
  }
</style>
