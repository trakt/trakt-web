<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import GroupIcon from "$lib/components/icons/GroupIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { onMount } from "svelte";

  const { onOpen, onClose }: { onOpen: () => void; onClose: () => void } =
    $props();

  const { track } = useTrack(AnalyticsEvent.ListCollaborator);

  onMount(() => {
    track({ action: "offer" });
  });

  const open = () => {
    track({ action: "offer-open" });
    onOpen();
  };
</script>

<div class="trakt-list-created-offer">
  <p class="bold">{m.header_list_created_collaborators()}</p>
  <p class="secondary">{m.text_list_created_collaborators()}</p>
  <div class="offer-actions">
    <Button
      label={m.button_text_add_collaborators()}
      color="purple"
      size="small"
      onclick={open}
    >
      {m.button_text_add_collaborators()}
      {#snippet icon()}
        <GroupIcon />
      {/snippet}
    </Button>
    <Button
      label={m.button_text_not_now()}
      color="default"
      size="small"
      onclick={onClose}
    >
      {m.button_text_not_now()}
    </Button>
  </div>
</div>

<style>
  .trakt-list-created-offer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .offer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-s);
    margin-block-start: var(--gap-s);
  }
</style>
