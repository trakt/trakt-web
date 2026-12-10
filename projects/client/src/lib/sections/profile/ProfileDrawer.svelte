<script lang="ts">
  import { page } from "$app/state";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import ScreenTimeDrawerHost from "../stats/ScreenTimeDrawerHost.svelte";
  import { isProfileSection } from "./_internal/isProfileSection.ts";
  import MatchDrawerHost from "./_internal/MatchDrawerHost.svelte";
  import {
    ProfileDrawers,
    profileDrawerNavigation,
  } from "./_internal/profileDrawerNavigation.ts";
  import ActivityDrawerHost from "./components/_internal/drawers/ActivityDrawerHost.svelte";
  import AllTimeStatsDrawerHost from "./components/_internal/drawers/AllTimeStatsDrawerHost.svelte";
  import ProfileSectionsDrawer from "./components/_internal/drawers/ProfileSectionsDrawer.svelte";
  import LeaderboardDrawerHost from "./leaderboard/LeaderboardDrawerHost.svelte";
  import VipStreakDrawerHost from "./vip-streak/VipStreakDrawerHost.svelte";
  import type { DisplayableProfileProps } from "./DisplayableProfileProps.ts";

  const { slug, profile }: DisplayableProfileProps = $props();

  const { drawer, sourceCommentId, highlightedFave, close } = $derived(
    profileDrawerNavigation(page.url.searchParams),
  );
</script>

<!--
  The gate wraps the whole chain, never one branch: a drawer only slides when
  the block that mounts it is the one that toggles.
-->
{#snippet drawers(hasSections: boolean)}
  {#if drawer === ProfileDrawers.ScreenTime}
    <ScreenTimeDrawerHost onClose={close} />
  {:else if drawer === ProfileDrawers.Activity}
    <ActivityDrawerHost {sourceCommentId} onClose={close} />
  {:else if drawer === ProfileDrawers.Match}
    <MatchDrawerHost {slug} {profile} onClose={close} />
  {:else if hasSections && isProfileSection(drawer)}
    <!-- One branch for every stat section, so paging between them keeps the
         same drawer open instead of closing one and opening the next. -->
    <ProfileSectionsDrawer
      {slug}
      {profile}
      section={drawer}
      {highlightedFave}
      onClose={close}
    />
  {:else if drawer === ProfileDrawers.Leaderboard}
    <LeaderboardDrawerHost {slug} onClose={close} />
  {:else if drawer === ProfileDrawers.AllTimeStats}
    <AllTimeStatsDrawerHost onClose={close} />
  {:else if drawer === ProfileDrawers.VipStreak}
    <VipStreakDrawerHost {slug} onClose={close} />
  {/if}
{/snippet}

<RenderForFeature flag={FeatureFlag.ProfileHeader} audience="director">
  {#snippet enabled()}
    {@render drawers(true)}
  {/snippet}
  {@render drawers(false)}
</RenderForFeature>
