<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import SendToFriends from "./_internal/SendToFriends.svelte";
  import ShareOutsideOptions from "./_internal/ShareOutsideOptions.svelte";
  import { toSendablePath } from "./toSendablePath";
  import type { ShareSheetProps } from "./models/ShareSheetProps";

  const {
    title,
    url,
    image,
    source,
    onClose,
  }: ShareSheetProps & { onClose: () => void } = $props();

  const sendablePath = $derived(toSendablePath(url));
</script>

<Drawer
  {onClose}
  title={m.header_send_to_friends()}
  metaInfo={title}
  size="auto"
>
  <div class="trakt-share-sheet">
    {#if sendablePath}
      <SendToFriends path={sendablePath} {onClose} />
    {/if}

    <ShareOutsideOptions {title} {url} {image} {source} {onClose} />
  </div>
</Drawer>

<style>
  .trakt-share-sheet {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }
</style>
