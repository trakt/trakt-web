<script lang="ts">
  import InsightSignalGlyph from "./InsightSignalGlyph.svelte";
  import type { InsightSignal } from "./InsightSignal.ts";

  /*
    One signal as a 44px row, on the same grid as the social column's avatar
    rows: the ring at the avatars' 44px, then its state as a title in the
    ring's colour and a quiet line saying where it comes from. Plain text,
    not a pill, so the title's left edge sits on the line below it.

    The whole row is the link into the Insights drawer, on the signal's own
    tab; the label carries the meaning the ring only hints at.
  */
  const { signal, href }: { signal: InsightSignal; href: string } = $props();
</script>

<!-- The drawer link is built from the page URL, so it is already resolved. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a
  class="trakt-insight-signal-row"
  {href}
  aria-label={signal.label}
  data-signal={signal.key}
  data-sveltekit-noscroll
  data-sveltekit-replacestate
  data-sveltekit-keepfocus
>
  <InsightSignalGlyph {signal} size={44} />
  <span class="row-text">
    <span class="row-title ellipsis" style:--signal-color={signal.color}>
      {signal.title}
    </span>
    <span class="row-subline">{signal.subline}</span>
  </span>
</a>
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style lang="scss">
  .trakt-insight-signal-row {
    display: flex;
    align-items: center;
    gap: var(--ni-12);

    height: var(--summary-header-row-height, var(--ni-44));
    min-width: 0;

    color: var(--color-text-primary);
    text-decoration: none;
  }

  .row-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .row-subline {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The social column's name type, so both columns read row for row. */
  .row-title {
    font-size: var(--font-size-text);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--signal-color);
  }

  :global([data-theme="light"]) .row-title {
    color: color-mix(in oklab, var(--signal-color) 40%, var(--color-foreground));
  }

  .row-subline {
    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-quiet);
  }
</style>
