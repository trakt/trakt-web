<script lang="ts">
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import { useUpNextList } from "$lib/sections/lists/progress/useUpNextList.ts";
  import { DEFAULT_PAGE_SIZE } from "$lib/utils/constants.ts";
  import { getDayKey } from "$lib/utils/date/getDayKey.ts";
  import {
    dashboardDrawerNavigation,
    DashboardDrawers,
  } from "../dashboard/_internal/dashboardDrawerNavigation";
  import StreakRailCard from "./_internal/StreakRailCard.svelte";
  import { toStreakMediaLabel } from "./_internal/toStreakMediaLabel.ts";
  import { useStreak } from "./_internal/useStreak";
  import { useStreakWeek } from "./_internal/useStreakWeek.ts";
  import { useStreakWeekItems } from "./_internal/useStreakWeekItems.ts";

  const { mode } = useDiscover();
  const { isEditMode } = useEditMode();

  const now = new Date();

  const { streakCount, bestCount, startDate, bestEndDate } = $derived(
    useStreak({ mode: $mode }),
  );
  const { week } = $derived(useStreakWeek({ mode: $mode }));
  const { entries } = useStreakWeekItems(mode);
  const { list: upNextList } = $derived(
    useUpNextList({ type: $mode, limit: DEFAULT_PAGE_SIZE }),
  );

  const upNext = $derived.by(() => {
    const entry = $upNextList.at(0);
    if (!entry) return null;

    return "show" in entry
      ? toStreakMediaLabel({ title: entry.show.title, episode: entry })
      : toStreakMediaLabel({ title: entry.title });
  });

  const watchedToday = $derived.by(() => {
    const todayKey = getDayKey(now);
    const entry = $entries
      .filter((item) => getDayKey(item.watchedAt) === todayKey)
      .toSorted((a, b) => b.watchedAt.getTime() - a.watchedAt.getTime())
      .at(0);
    if (!entry) return null;

    return entry.type === "movie"
      ? toStreakMediaLabel({ title: entry.movie.title })
      : toStreakMediaLabel({ title: entry.show.title, episode: entry.episode });
  });

  const { buildDrawerLink } = dashboardDrawerNavigation();
  const drilldownLink = $derived(buildDrawerLink(DashboardDrawers.Streak));
</script>

{#if $week}
  <StreakRailCard
    count={$streakCount}
    best={$bestCount}
    startDate={$startDate}
    bestEndDate={$bestEndDate}
    week={$week}
    {now}
    {upNext}
    {watchedToday}
    isLinkDisabled={$isEditMode}
    href={drilldownLink.href}
  />
{/if}
