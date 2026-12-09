<script lang="ts">
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import type { AwardTally } from "./models/AwardTally.ts";
  import { toAwardSummaryParts } from "./toAwardSummaryParts.ts";

  const {
    tallies,
    isSingleLine = false,
    isCompact = false,
    tone = "gold",
  }: {
    tallies: ReadonlyArray<AwardTally>;
    isSingleLine?: boolean;
    /** Only the lead ceremony spells out its nominations. */
    isCompact?: boolean;
    /** `plain` keeps gold for the drawer's win laurels alone. */
    tone?: "gold" | "plain";
  } = $props();

  const parts = $derived(toAwardSummaryParts(tallies, { isCompact }));
</script>

<p
  class="trakt-award-summary-line secondary"
  class:ellipsis={isSingleLine}
  data-tone={tone}
>
  {#each parts as part, index (part.id)}
    {#if index > 0}
      <span class="summary-separator" aria-hidden="true">·</span>
    {/if}
    <span class="summary-part" data-kind={part.kind}>
      <MessageWithBold message={part.message} />
    </span>
  {/each}
</p>

<style lang="scss">
  .trakt-award-summary-line {
    margin: 0;
    font-size: var(--font-size-text);
    font-weight: 400;

    .summary-separator {
      margin-inline: var(--ni-4);
    }

    .summary-part :global(b) {
      font-weight: inherit;
      color: inherit;
    }

    .summary-part[data-kind="wins"] :global(b),
    .summary-part[data-kind="festival"] :global(b) {
      font-weight: 600;
      color: var(--color-award-gold-text);
    }

    &[data-tone="plain"] {
      line-height: var(--ni-20);
      color: var(--color-award-ink-quiet);

      .summary-part[data-kind="wins"] :global(b),
      .summary-part[data-kind="festival"] :global(b) {
        font-weight: 700;
        color: var(--color-text-primary);
      }
    }
  }
</style>
