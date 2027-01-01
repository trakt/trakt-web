<script lang="ts">
  import StoryTapZones from "$lib/components/story/StoryTapZones.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { TodayStoryTapZonesProps } from "./TodayStoryTapZonesProps.ts";

  const { isFlipped, ...handlers }: TodayStoryTapZonesProps = $props();
</script>

<StoryTapZones
  zones={[
    { zone: "previous", label: m.button_label_previous_story() },
    {
      zone: "flip",
      label: isFlipped
        ? m.button_label_hide_details()
        : m.button_label_show_details(),
      isPressed: isFlipped,
    },
    { zone: "next", label: m.button_label_next_story() },
  ]}
  {...handlers}
/>
