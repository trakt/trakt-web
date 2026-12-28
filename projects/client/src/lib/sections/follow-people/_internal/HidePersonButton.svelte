<script lang="ts">
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import PersonCoverButton from "./PersonCoverButton.svelte";

  const { name, onclick }: { name: string; onclick: () => void } = $props();
</script>

<PersonCoverButton
  placement="top"
  label={m.button_label_hide_person({ name })}
  {onclick}
>
  <CloseIcon />
</PersonCoverButton>
