<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    count,
    onRemoveAll,
  }: {
    count: number;
    onRemoveAll: () => void;
  } = $props();
</script>

<div class="trakt-watchlist-cleanup-bar">
  <p class="secondary ellipsis">{m.text_cleanup_bar_note()}</p>

  <Button
    size="small"
    color="red"
    label={m.button_label_cleanup_remove_all({ count })}
    onclick={onRemoveAll}
  >
    {m.button_text_cleanup_remove_all({ count })}
  </Button>
</div>

<style>
  .trakt-watchlist-cleanup-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-m);

    padding: var(--gap-s) var(--layout-distance-side);
  }
</style>
