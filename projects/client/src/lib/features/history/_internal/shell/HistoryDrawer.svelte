<script lang="ts">
  import CalendarSidebar from "$lib/features/calendar/_internal/CalendarSidebar.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { Snippet } from "svelte";

  const {
    onClose,
    monthCard,
  }: {
    onClose: () => void;
    monthCard: Snippet;
  } = $props();
</script>

<CalendarSidebar {onClose} title={m.list_title_history()}>
  {@render monthCard()}
</CalendarSidebar>
