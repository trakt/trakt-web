<script lang="ts">
  import type { MatchTabProps } from "./MatchTabProps.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { MATCH_LOW_THRESHOLD } from "./constants/matchRing.ts";
  import HypeStories from "./HypeStories.svelte";
  import { matchLevel } from "./matchLevel.ts";
  import MatchStories from "./MatchStories.svelte";
  import { matchTiers } from "./matchTiers.ts";
  import MatchProfile from "../MatchProfile.svelte";

  const { score, kind, reasons, taste, media }: MatchTabProps = $props();

  const { user } = useUser();

  const level = $derived(matchLevel(score, kind));
  const storyColor = $derived(
    level === 0 ? undefined : matchTiers(kind)[level].color,
  );

  const hasReasons = $derived(
    $user.isVip && score >= MATCH_LOW_THRESHOLD && kind !== "hype",
  );
</script>

<div class="trakt-match-tab">
  <MatchProfile {score} {kind} {reasons} {taste} {media} />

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
</style>
