<script lang="ts">
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import * as m from "$lib/features/i18n/messages.ts";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import { useLeaderboard } from "../../stores/useLeaderboard.ts";
  import LeaderboardPodium from "./LeaderboardPodium.svelte";
  import ProfileStatColumn from "./ProfileStatColumn.svelte";
  import ProfileStatRows from "./ProfileStatRows.svelte";
  import { toLeaderboardPodium } from "./toLeaderboardPodium.ts";
  import { toLeaderboardStanding } from "./toLeaderboardStanding.ts";

  const LEADERBOARD_PAGE_SIZE = 10;

  const { slug }: { slug: string } = $props();

  const { isMe } = $derived(useIsMe(slug));

  // The leaderboard only exists for the viewer, so it is always read as "me".
  const { list, isLoading } = useLeaderboard({
    slug: "me",
    limit: LEADERBOARD_PAGE_SIZE,
  });

  const { buildLeaderboardDrawerLink } = profileDrawerNavigation();
  const link = $derived(buildLeaderboardDrawerLink());

  const podium = $derived($isMe ? toLeaderboardPodium($list) : []);
  const standing = $derived(
    $isMe ? [] : toLeaderboardStanding({ entries: $list, slug }),
  );
</script>

{#if $isLoading || podium.length > 0 || standing.length > 0}
  <ProfileStatColumn
    title={m.text_leaderboard()}
    href={link.href}
   
  >
    {#if $isMe}
      <LeaderboardPodium places={podium} isLoading={$isLoading} />
    {:else}
      <ProfileStatRows rows={standing} isLoading={$isLoading} />
    {/if}
  </ProfileStatColumn>
{/if}
