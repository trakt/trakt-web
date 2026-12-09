<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import type { Snippet } from "svelte";

  /*
    One row of a person strip column: a tile, a title and a line of detail.
    It sits on the summary header's own row tokens, so every column of the
    strip keeps one rhythm.
  */
  const {
    title,
    href,
    label,
    tile,
    children,
  }: {
    title: string;
    href?: string;
    label?: string;
    tile: Snippet;
    children: Snippet;
  } = $props();
</script>

{#snippet body()}
  <span class="row-body">
    <span class="row-tile">{@render tile()}</span>

    <span class="row-info">
      <span class="row-title ellipsis"><bdi>{title}</bdi></span>
      <span class="row-detail">{@render children()}</span>
    </span>
  </span>
{/snippet}

<div class="trakt-person-strip-row" data-linked={href ? "" : undefined}>
  {#if href}
    <Link {href} {label} color="inherit" target="_self">
      {@render body()}
    </Link>
  {:else}
    {@render body()}
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-strip-row {
    min-width: 0;

    :global(a) {
      display: block;
      border-radius: var(--border-radius-s);

      text-decoration: none;
    }

    @include for-mouse {
      &[data-linked]:hover .row-title {
        text-decoration: underline;
        text-underline-offset: var(--ni-3);
      }
    }
  }

  .row-body {
    display: flex;
    align-items: center;
    gap: var(--ni-12);

    height: var(--summary-header-row-height, var(--ni-44));
    min-width: 0;
  }

  .row-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;

    width: var(--summary-header-tile, var(--ni-44));
    height: var(--summary-header-row-height, var(--ni-44));
  }

  .row-info {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);

    min-width: 0;
  }

  /* Sized on the spans: the global sheet sets every bare span to 14px. */
  .row-info .row-title {
    font-size: var(--font-size-text);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);
  }

  .row-info .row-detail {
    display: flex;
    align-items: center;
    gap: var(--ni-6);

    min-width: 0;
    /* Fixed, so a taller tag inside cannot push the title off its line. */
    height: var(--ni-16);

    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-quiet);
    white-space: nowrap;

    :global(span) {
      font-size: inherit;
      line-height: inherit;
      color: inherit;
    }
  }
</style>
