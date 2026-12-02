<script lang="ts">
  import { goto } from "$app/navigation";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import FullScreenLivingPoster from "$lib/features/living-poster/components/FullScreenLivingPoster.svelte";
  import * as m from "$lib/features/i18n/messages";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import TraktPage from "../layout/TraktPage.svelte";
  import NavbarStateSetter from "../navbar/NavbarStateSetter.svelte";

  const {
    type,
    slug,
    media,
  }: {
    type: MediaType;
    slug: string;
    media: MediaEntry | null | undefined;
  } = $props();

  const closeHref = $derived(UrlBuilder.media(type, media?.slug ?? slug));

  const target = $derived(media && { type, id: media.id });

  const poster = $derived(
    media && { src: media.poster.url.medium, alt: media.title },
  );

  const onkeydown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;

    // eslint-disable-next-line svelte/no-navigation-without-resolve
    goto(closeHref);
  };

  let stage: HTMLDivElement | undefined = $state();

  $effect(() => {
    stage?.focus({ preventScroll: true });
  });
</script>

<TraktPage
  audience="all"
  title={media?.title}
  image={media?.poster.url.thumb}
  mode="content-only"
  isIndexable={false}
>
  <NavbarStateSetter mode="hidden" />

  <div
    class="trakt-living-poster-page"
    data-theme="dark"
    role="dialog"
    aria-modal="true"
    aria-label={media?.title}
    tabindex="-1"
    bind:this={stage}
    {onkeydown}
  >
    <div class="living-poster-page-close">
      <ActionButton
        href={closeHref}
        label={m.button_label_close()}
        variant="secondary"
        style="ghost"
      >
        <CloseIcon />
      </ActionButton>
    </div>

    <FullScreenLivingPoster {target} {poster} />
  </div>
</TraktPage>

<style>
  .trakt-living-poster-page {
    position: fixed;
    inset: 0;
    z-index: var(--layer-dialog);

    display: grid;
    place-items: center;

    background: var(--shade-1000);
    outline: none;
  }

  .living-poster-page-close {
    position: absolute;
    z-index: var(--layer-raised);
    inset-block-start: calc(var(--gap-m) + env(safe-area-inset-top));
    inset-inline-start: var(--gap-m);
  }
</style>
