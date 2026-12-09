<script lang="ts">
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import ProfileStatColumn from "./ProfileStatColumn.svelte";
  import type { ProfileStatRow } from "./ProfileStatRow.ts";
  import ProfileStatRows from "./ProfileStatRows.svelte";
  import { toStatDuration } from "./toStatDuration.ts";
  import { useProfileStats } from "./useProfileStats.ts";

  const { slug }: { slug: string } = $props();

  const { stats, isLoading } = useProfileStats(fromRune(() => slug));

  const { buildAllTimeStatsDrawerLink } = profileDrawerNavigation();
  const link = $derived(buildAllTimeStatsDrawerLink());

  const rows = $derived.by((): ProfileStatRow[] => {
    if (!$stats) return [];

    const locale = languageTag();

    return [
      {
        key: "episodes",
        value: toGroupedNumber($stats.episodes.watched, locale),
        label: m.stat_label_episodes(),
      },
      {
        key: "movies",
        value: toGroupedNumber($stats.movies.watched, locale),
        label: m.stat_label_movies(),
      },
      {
        key: "watched",
        value: toStatDuration({
          minutes: $stats.totalMinutes,
          span: "lifetime",
          locale,
        }),
        label: m.stat_label_watched(),
      },
    ];
  });
</script>

{#if $isLoading || rows.length > 0}
  <ProfileStatColumn title={m.text_lifetime()} href={link.href}>
    <ProfileStatRows {rows} isLoading={$isLoading} />
  </ProfileStatColumn>
{/if}
