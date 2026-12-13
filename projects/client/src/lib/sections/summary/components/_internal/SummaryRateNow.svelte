<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import MediaReactionsBadge from "$lib/features/media-reactions/MediaReactionsBadge.svelte";
  import type { RateNowProps } from "../rating/models/RateNowProps";
  import RateNow from "../rating/RateNow.svelte";

  const {
    title,
    slug,
    ...target
  }: RateNowProps & { title: string; slug: string } = $props();
</script>

<div class="trakt-summary-rate-now">
  <RateNow {...target} source="rate-now" />
  {#if target.type === "movie" || target.type === "show"}
    <MediaReactionsBadge
      type={target.type}
      {slug}
      id={target.media.id}
      variant="compact"
      source="rate-now"
    />
  {/if}
  <ShareButton
    size="small"
    {title}
    source={{ id: "rate-now", type: target.type }}
  />
</div>

<style>
  .trakt-summary-rate-now {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xs);

    width: 100%;

    :global(.trakt-action-button[disabled]) {
      background-color: transparent;
      opacity: 0.3;
    }
  }
</style>
