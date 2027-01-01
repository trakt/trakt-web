<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { filter } from "rxjs";
  import { useCaughtUpSeason } from "../recap/useCaughtUpSeason.ts";
  import { useSeasonRecap } from "../recap/useSeasonRecap.ts";
  import RecapPlayerDrawer from "./_internal/RecapPlayerDrawer.svelte";
  import type { RecapPlayerDrawerHostProps } from "./RecapPlayerDrawerHostProps.ts";

  const { show, seasons, onClose, fallback }: RecapPlayerDrawerHostProps =
    $props();

  const caughtUpSeason = useCaughtUpSeason(
    fromRune(() => ({ showId: show.id, seasons })),
  );
  const season = $derived($caughtUpSeason ?? 0);

  const { recap, isVip } = useSeasonRecap(
    fromRune(() => ({ slug: show.slug, season, enabled: season > 0 })),
  );

  const lastKnownRecap = recap.pipe(filter((value) => value !== undefined));
</script>

{#if $lastKnownRecap?.scenes}
  <RecapPlayerDrawer
    recap={$lastKnownRecap}
    scenes={$lastKnownRecap.scenes}
    {show}
    {seasons}
    isVip={$isVip}
    {onClose}
  />
{:else if $lastKnownRecap !== undefined}
  {@render fallback()}
{/if}
