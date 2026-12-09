<script lang="ts">
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { useIs24HourClock } from "$lib/features/auth/stores/useIs24HourClock.ts";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { isMaxDate } from "$lib/utils/date/isMaxDate";
  import { toHumanTime } from "$lib/utils/formatting/date/toHumanTime.ts";

  const { airDate }: { airDate: Date } = $props();

  const { is24Hour } = useIs24HourClock();

  const time = $derived(
    isMaxDate(airDate)
      ? m.tag_text_tba()
      : toHumanTime({
          date: airDate,
          locale: getLocale(),
          is24Hour: $is24Hour,
        }),
  );
</script>

<StemTag>
  <p class="bold no-wrap">
    {time}
  </p>
</StemTag>
