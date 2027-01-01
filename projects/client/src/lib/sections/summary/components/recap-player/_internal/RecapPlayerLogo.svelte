<script lang="ts">
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { PLACEHOLDERS } from "$lib/utils/assets";
  import { isDarkPicture } from "./isDarkPicture.ts";
  import { toPictureInset } from "./toPictureInset.ts";

  const { show }: { show: Pick<ShowEntry, "logo" | "title"> } = $props();

  let isLoaded = $state(false);
  let isDark = $state(false);
  let inset = $state(0);
  let hasFailed = $state(false);

  const src = $derived(show.logo.url.medium);
  const hasLogo = $derived(!PLACEHOLDERS.includes(src) && !hasFailed);

  function onLoad(event: Event) {
    const image = event.currentTarget as HTMLImageElement;
    isDark = isDarkPicture(image);
    inset = toPictureInset(image);
    isLoaded = true;
  }
</script>

{#if hasLogo}
  <img
    class="trakt-recap-player-logo"
    class:is-loaded={isLoaded}
    class:is-dark={isDark}
    style:--logo-inset={inset}
    crossorigin="anonymous"
    {src}
    alt={show.title}
    onload={onLoad}
    onerror={() => (hasFailed = true)}
  />
{:else}
  <h2>{show.title}</h2>
{/if}

<style>
  .trakt-recap-player-logo {
    display: block;
    align-self: flex-start;
    max-width: min(var(--ni-320), 80%);
    max-height: var(--ni-112);
    /* The visible part of the logo lines up with the text around it. */
    translate: calc(var(--logo-inset) * -100%) 0;
    opacity: 0;
    transition: opacity calc(var(--transition-increment) * 5) ease-out
      var(--transition-increment);

    &.is-loaded {
      opacity: 1;
    }

    &.is-dark {
      filter: brightness(0) invert(1);
    }
  }
</style>
