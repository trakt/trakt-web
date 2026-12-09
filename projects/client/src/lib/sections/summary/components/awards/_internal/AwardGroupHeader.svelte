<script lang="ts">
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";

  const {
    title,
    meta,
    tally,
    isNumeric = false,
  }: {
    title: string;
    meta?: string;
    tally: string;
    isNumeric?: boolean;
  } = $props();
</script>

<li class="trakt-award-group-header">
  <h3 class="group-title" class:is-numeric={isNumeric}>{title}</h3>
  {#if meta}
    <span class="group-meta ellipsis">{meta}</span>
  {/if}
  <span class="group-tally">
    <MessageWithBold message={tally} />
  </span>
</li>

<style lang="scss">
  .trakt-award-group-header {
    display: flex;
    align-items: baseline;
    gap: var(--ni-8);
    min-width: 0;

    margin-block-start: var(--ni-24);
    padding-block: var(--ni-20) var(--ni-4);
    border-block-start: var(--ni-1) solid
      color-mix(in srgb, var(--color-foreground) 7%, transparent);

    .group-title {
      flex: none;
      margin: 0;

      font-size: var(--ni-11);
      font-weight: 700;
      line-height: var(--ni-16);
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--color-award-ink);
    }

    /* A decade keeps its lowercase s: "2020s", never "2020S". */
    .group-title.is-numeric {
      text-transform: none;
    }

    .group-meta,
    .group-tally {
      font-size: var(--ni-12);
      line-height: var(--ni-16);
    }

    .group-meta {
      min-width: 0;
      color: var(--color-award-ink-faint);
    }

    .group-tally {
      flex: none;
      margin-inline-start: auto;
      color: var(--color-award-ink-quiet);

      :global(b) {
        font-weight: 700;
        color: var(--color-text-primary);
      }
    }
  }
</style>
