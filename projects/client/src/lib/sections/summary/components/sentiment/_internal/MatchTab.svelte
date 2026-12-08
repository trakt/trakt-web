<script lang="ts">
  import type { MatchTabProps } from "./MatchTabProps.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { MATCH_LOW_THRESHOLD } from "./constants/matchRing.ts";
  import HypeStories from "./HypeStories.svelte";
  import { matchHeadline } from "./matchHeadline.ts";
  import { matchLevel } from "./matchLevel.ts";
  import MatchStories from "./MatchStories.svelte";
  import { matchTiers } from "./matchTiers.ts";
  import MatchOrbit from "./MatchOrbit.svelte";
  import MatchTierHeading from "./MatchTierHeading.svelte";
  import MatchTierLadder from "./MatchTierLadder.svelte";

  const { score, kind, reasons, taste, media }: MatchTabProps = $props();

  const { user } = useUser();

  const level = $derived(matchLevel(score, kind));
  const storyColor = $derived(
    level === 0 ? undefined : matchTiers(kind)[level].color,
  );

  const headline = $derived(
    matchHeadline({
      kind,
      reasons,
      taste,
      rating: media.rating,
      votes: media.votes,
      locale: getLocale(),
    }),
  );

  const hasReasons = $derived(
    $user.isVip && score >= MATCH_LOW_THRESHOLD && kind !== "hype",
  );
</script>

<div class="trakt-match-tab">
  <div class="trakt-match-tier">
    <div class="trakt-match-score">
      <MatchOrbit {score} {kind} size="drawer" />
      <MatchTierHeading {score} {kind} {headline} size="drawer" />
    </div>
    <MatchTierLadder {score} {kind} />
  </div>

  <div class="trakt-match-stories-slot" style:--insights-story-color={storyColor}>
    {#if kind === "hype"}
      <HypeStories {reasons} {taste} {media} />
    {:else}
      <MatchStories {taste} {media} hasSources={hasReasons} />
    {/if}
  </div>

  <RenderFor audience="free">
    <UpsellCta source="sentiment">
      {m.text_vip_upsell_sentiment()}
    </UpsellCta>
  </RenderFor>
</div>

<style>
  .trakt-match-tab {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xl);
  }

  .trakt-match-tier {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .trakt-match-score {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
  }
</style>
