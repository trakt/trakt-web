<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import SidePanelIcon from "$lib/components/icons/SidePanelIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { onOpen }: { onOpen: () => void } = $props();
</script>

<ActionButton
  label={m.button_label_history_open_panel()}
  style="ghost"
  onclick={onOpen}
>
  <SidePanelIcon />
</ActionButton>
