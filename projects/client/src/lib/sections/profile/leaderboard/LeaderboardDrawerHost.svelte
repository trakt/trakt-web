<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { onMount } from "svelte";
  import LeaderboardList from "./LeaderboardList.svelte";

  type LeaderboardDrawerHostProps = {
    slug: string;
    onClose: () => void;
  };

  const { slug, onClose }: LeaderboardDrawerHostProps = $props();
  const { track } = useTrack(AnalyticsEvent.Drilldown);

  onMount(() => track({ source: "leaderboard" }));

  let isOpened = $state(false);
</script>

<Drawer
  {onClose}
  title={m.header_follows_leaderboard()}
  size="tall"
  onOpened={() => (isOpened = true)}
>
  {#if isOpened}
    <LeaderboardList {slug} />
  {/if}
</Drawer>
