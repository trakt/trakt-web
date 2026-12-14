<script lang="ts">
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import {
    dashboardDrawerNavigation,
    DashboardDrawers,
  } from "$lib/sections/dashboard/_internal/dashboardDrawerNavigation.ts";
  import StreakRailCard from "$lib/sections/stats/_internal/StreakRailCard.svelte";
  import { useStreak } from "$lib/sections/stats/_internal/useStreak.ts";
  import { useStreakWeek } from "$lib/sections/stats/_internal/useStreakWeek.ts";

  const {
    count,
    layout,
    now,
    isLive,
  }: {
    count: number;
    layout: "tablet" | "phone";
    now: Date;
    isLive: boolean;
  } = $props();

  const { mode } = useDiscover();

  const { bestCount, startDate, bestEndDate } = $derived(
    useStreak({ mode: $mode }),
  );
  const { week } = $derived(useStreakWeek({ mode: $mode }));

  const { buildDrawerLink } = dashboardDrawerNavigation();
  const drilldownLink = $derived(buildDrawerLink(DashboardDrawers.Streak));
</script>

{#if $week}
  <StreakRailCard
    variant={layout === "phone" ? "bar" : "strip"}
    hasCaption={layout === "tablet"}
    {count}
    {isLive}
    best={$bestCount}
    startDate={$startDate}
    bestEndDate={$bestEndDate}
    week={$week}
    {now}
    upNext={null}
    watchedToday={null}
    isLinkDisabled={false}
    href={drilldownLink.href}
  />
{/if}
