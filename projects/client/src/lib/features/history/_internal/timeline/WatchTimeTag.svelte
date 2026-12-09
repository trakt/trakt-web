<script lang="ts">
  import StemTag from "$lib/components/tags/StemTag.svelte";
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

    return toWatchTimeSpan({ from: date, to, locale, is24Hour });
  });
</script>

<div class="history-watch-time-tag">
  <StemTag>
    <p class="bold no-wrap">{label}</p>
  </StemTag>
</div>

<style>
  .history-watch-time-tag {
    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);

    font-variant-numeric: tabular-nums;
  }
</style>
