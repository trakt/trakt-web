<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import { matchHeadline } from "./_internal/matchHeadline.ts";
  import MatchOrbit from "./_internal/MatchOrbit.svelte";
  import MatchTierHeading from "./_internal/MatchTierHeading.svelte";
  import MatchTierLadder from "./_internal/MatchTierLadder.svelte";
  import type { MatchProfileProps } from "./MatchProfileProps.ts";

  const {
    score,
    kind,
    reasons,
    taste,
    media,
    size = "drawer",
  }: MatchProfileProps = $props();

  const headline = $derived(
    matchHeadline({
      score,
      kind,
      reasons,
      taste,
      rating: media.rating,
      votes: media.votes,
      locale: getLocale(),
    }),
  );
</script>

<div class="trakt-match-profile" data-size={size}>
  <div class="trakt-match-score">
    <MatchOrbit {score} {kind} {size} />
    <MatchTierHeading {score} {kind} {headline} {size} />
  </div>
  {#if size !== "small"}
    <MatchTierLadder {score} {kind} />
  {/if}
</div>

<style>
  .trakt-match-profile {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .trakt-match-score {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    [data-size="small"] & {
      gap: var(--gap-xs);
    }
  }
</style>
