<script lang="ts">
  import InfoTag from "$lib/components/media/tags/InfoTag.svelte";
  import type { CleanupReason } from "$lib/requests/models/CleanupReason.ts";
  import { toCleanupReasonText } from "./toCleanupReasonText.ts";

  const {
    reasons,
    layout,
  }: {
    reasons: CleanupReason[];
    layout: "row" | "stack";
  } = $props();
</script>

{#if reasons.length > 0}
  <div class="trakt-cleanup-reason-tags" data-layout={layout}>
    {#each reasons as reason (reason.type)}
      <InfoTag>{toCleanupReasonText(reason)}</InfoTag>
    {/each}
  </div>
{/if}

<style>
  .trakt-cleanup-reason-tags {
    display: flex;
    gap: var(--gap-micro) var(--gap-xxs);

    min-width: 0;
    max-width: 100%;

    &[data-layout="row"] {
      align-items: center;
      overflow: hidden;

      margin-inline-end: auto;
    }

    &[data-layout="stack"] {
      flex-direction: column;
      align-items: flex-start;

      width: 100%;
    }

    :global(.trakt-stem-tag) {
      min-width: 0;
      max-width: 100%;
    }

    :global(p) {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }

  :global(.trakt-tag-bar:has(> .trakt-cleanup-reason-tags)) {
    min-width: 0;
  }
</style>
