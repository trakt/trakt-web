<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import type { ToggleOption } from "$lib/components/toggles/ToggleOption.ts";
  import * as m from "$lib/features/i18n/messages.ts";

  type HistoryFilter = "all" | "to-rate";

  const {
    isToRate,
    toRateCount,
    onChange,
  }: {
    isToRate: boolean;
    toRateCount: number;
    onChange: (isToRate: boolean) => void;
  } = $props();

  const options = $derived<ToggleOption<HistoryFilter>[]>([
    {
      value: "all",
      text: m.text_history_filter_all,
      label: m.label_history_filter_all,
      icon: allIcon,
    },
    {
      value: "to-rate",
      text: m.text_history_filter_to_rate,
      label: m.label_history_filter_to_rate,
      icon: toRateIcon,
      ...(toRateCount > 0 ? { count: toRateCount } : {}),
    },
  ]);
</script>

{#snippet allIcon()}
  <ClockIcon />
{/snippet}

{#snippet toRateIcon()}
  <RatingIcon variant="user" style="unrated" />
{/snippet}

<Toggler
  variant="selected-icon"
  value={isToRate ? "to-rate" : "all"}
  {options}
  onChange={(value) => onChange(value === "to-rate")}
/>
