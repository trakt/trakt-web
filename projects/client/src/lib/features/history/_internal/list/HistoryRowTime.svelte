<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import { toWatchClockTime } from "$lib/utils/formatting/date/toWatchClockTime.ts";
  import { toWatchTimeSpan } from "../grouping/toWatchTimeSpan.ts";

  const { date, to }: { date: Date; to?: Date } = $props();

  const { user } = useUser();

  const label = $derived.by(() => {
    const locale = languageTag();
    const is24Hour = $user?.preferences.is24Hour ?? false;

    if (!to) return toWatchClockTime({ date, locale, is24Hour });

    return toWatchTimeSpan({
      from: date,
      to,
      locale,
      is24Hour,
      isSpaced: true,
    });
  });
</script>

<p class="history-row-time secondary no-wrap">
  <ClockIcon />
  <bdi dir="ltr">{label}</bdi>
</p>

<style>
  .history-row-time {
    display: flex;
    align-items: center;
    gap: var(--ni-6);

    font-size: var(--row-line-size, var(--font-size-text-small));
    font-variant-numeric: tabular-nums;

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
      flex-shrink: 0;
    }
  }
</style>
