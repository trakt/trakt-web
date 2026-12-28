<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import WatchWithMessage from "./WatchWithMessage.svelte";

  const { onRetry }: { onRetry?: () => void } = $props();
</script>

{#if onRetry}
  <WatchWithMessage
    title={m.header_watch_with_friends_error()}
    description={m.text_watch_with_error()}
  >
    {#snippet action()}
      <Button
        style="outline"
        color="purple"
        size="small"
        label={m.button_label_retry()}
        onclick={onRetry}
      >
        {m.button_text_retry()}
      </Button>
    {/snippet}
  </WatchWithMessage>
{:else}
  <WatchWithMessage
    title={m.header_watch_with_no_friends()}
    description={m.text_watch_with_no_friends()}
  >
    {#snippet action()}
      <Button
        href={`${UrlBuilder.about()}#meet-the-team`}
        style="outline"
        color="purple"
        size="small"
        label={m.link_text_watch_with_find_people()}
      >
        {m.link_text_watch_with_find_people()}
      </Button>
    {/snippet}
  </WatchWithMessage>
{/if}
