<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import AllTimeStatsContent from "./AllTimeStatsContent.svelte";

  const { onClose }: { onClose: () => void } = $props();
</script>

<Drawer {onClose} title={m.text_all_time()} size="auto">
  <AllTimeStatsContent />
</Drawer>
