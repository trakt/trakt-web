<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import SendToFriends from "./_internal/SendToFriends.svelte";
  import ShareOutsideOptions from "./_internal/ShareOutsideOptions.svelte";
  import { useSocialHub } from "./useSocialHub";
  import { toSendablePath } from "./toSendablePath";
  import type { ShareSheetProps } from "./models/ShareSheetProps";

  const {
    title,
    url,
    image,
    source,
    friendIds,
    onClose,
  }: ShareSheetProps & { onClose: () => void } = $props();

  const { isActive } = useSocialHub();
  const sendablePath = $derived($isActive ? toSendablePath(url) : null);
</script>

{#snippet badge()}
  <StemTag
    --color-background-stem-tag="var(--color-background-preview-tag)"
    --color-foreground-stem-tag="var(--color-text-preview-tag)"
    text={m.badge_text_beta()}
  />
{/snippet}

<Drawer
  {onClose}
  title={sendablePath ? m.header_send_to_friends() : m.button_text_share()}
  metaInfo={title}
  size="auto"
  badge={sendablePath ? badge : undefined}
>
  <div class="trakt-share-sheet">
    {#if sendablePath}
      <SendToFriends
        path={sendablePath}
        source={source.id}
        {friendIds}
        {onClose}
      />
    {/if}

    <ShareOutsideOptions
      {title}
      {url}
      {image}
      {source}
      {onClose}
      hasHeading={sendablePath != null}
    />
  </div>
</Drawer>

<style>
  .trakt-share-sheet {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }
</style>
