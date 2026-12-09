<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";
  import SummaryActionsBar from "$lib/sections/summary/components/SummaryActionsBar.svelte";
  import ListActions from "$lib/sections/lists/user/ListActions.svelte";

  const { list }: { list: MediaListSummary } = $props();
</script>

<div class="trakt-list-masthead-actions">
  <SummaryActionsBar>
    <ShareButton title={list.name} source={{ id: "user-list" }} />
    <ListActions {list} />
  </SummaryActionsBar>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-masthead-actions {
    --summary-actions-bar-width: max-content;

    display: flex;
    justify-content: center;

    max-width: 100%;
  }
</style>
