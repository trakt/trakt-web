<script lang="ts">
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import { useMonthToDate } from "../../stores/useMonthToDate.ts";
  import ProfileStatColumn from "./ProfileStatColumn.svelte";
  import type { ProfileStatRow } from "./ProfileStatRow.ts";
  import ProfileStatRows from "./ProfileStatRows.svelte";
  import { toStatDuration } from "./toStatDuration.ts";

  const { slug }: { slug: string } = $props();

  const { isMe } = $derived(useIsMe(slug));
  const { monthToDate, isLoading } = $derived(useMonthToDate({ slug }));

  const { buildMonthStatsDrawerLink } = profileDrawerNavigation();
  const link = $derived(buildMonthStatsDrawerLink());

  const rows = $derived.by((): ProfileStatRow[] => {
    const locale = languageTag();
    const { episodeCount, minuteCount, movieCount, ratingCount } =
      $monthToDate;
    const hasGain = episodeCount > 0;

    return [
      {
        key: "episodes",
        value: hasGain
          ? `+${toGroupedNumber(episodeCount, locale)}`
          : toGroupedNumber(0, locale),
        label: m.stat_label_episodes(),
        tone: hasGain ? "gain" : undefined,
      },
      {
        key: "watched",
        value: toStatDuration({ minutes: minuteCount, span: "month", locale }),
        label: m.stat_label_watched(),
      },
      $isMe && ratingCount != null
        ? {
          key: "ratings",
          value: toGroupedNumber(ratingCount, locale),
          label: m.stat_label_ratings(),
        }
        : {
          key: "movies",
          value: toGroupedNumber(movieCount, locale),
          label: m.stat_label_movies(),
        },
    ];
  });
</script>

<ProfileStatColumn title={m.text_this_month()} href={link.href}>
  <ProfileStatRows {rows} isLoading={$isLoading} />
</ProfileStatColumn>
