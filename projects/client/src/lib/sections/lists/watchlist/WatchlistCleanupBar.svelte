<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    count,
    onRemoveAll,
    onReview,
  }: {
    count: number;
    onRemoveAll: () => void;
    onReview: () => void;
  } = $props();
</script>

<div class="trakt-watchlist-cleanup-bar">
  <Button
    size="small"
    color="purple"
    label={m.button_label_cleanup_review()}
    onclick={onReview}
  >
    {m.button_text_cleanup_review()}
  </Button>

  <Button
    size="small"
    color="red"
    style="ghost"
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
    gap: var(--gap-s);

    padding: var(--gap-xs) var(--layout-distance-side);
  }
</style>
