<script lang="ts">
  import AvatarPill from "$lib/components/avatar-pill/AvatarPill.svelte";
  import AvatarPillSkeleton from "$lib/components/avatar-pill/AvatarPillSkeleton.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { seasonLabel } from "$lib/utils/intl/seasonLabel.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useCaughtUpSeason } from "../recap/useCaughtUpSeason.ts";
  import { useSeasonRecap } from "../recap/useSeasonRecap.ts";
  import type { RecapPlayerPillProps } from "./RecapPlayerPillProps.ts";

  const { show, seasons, fallback }: RecapPlayerPillProps = $props();

  const caughtUpSeason = useCaughtUpSeason(
    fromRune(() => ({ showId: show.id, seasons })),
  );
  const season = $derived($caughtUpSeason ?? 0);
  const { recap } = useSeasonRecap(
    fromRune(() => ({
      slug: show.slug,
      season,
      enabled: season > 0,
    })),
  );
  const isLoading = $derived(
    $caughtUpSeason === null || (season > 0 && $recap === undefined),
  );

  const { buildDrawerLink } = summaryDrawerNavigation();
  const drawerLink = $derived(buildDrawerLink(SummaryDrawers.SeasonRecap));
  const scope = $derived(seasonLabel(season));
</script>

{#snippet icon()}
  <PlayArrowIcon />
{/snippet}

{#if isLoading}
  <AvatarPillSkeleton countWidth="8ch" labelWidth="8ch" />
{:else if !$recap?.scenes}
  {@render fallback()}
{:else}
  <AvatarPill
    avatars={[]}
    countLabel={m.button_text_recap()}
    label={scope}
    ariaLabel={m.button_label_open_season_recap({ season: scope })}
    href={drawerLink.href}
    noscroll={drawerLink.noscroll}
    replacestate={drawerLink.replacestate}
    {icon}
  />
{/if}
