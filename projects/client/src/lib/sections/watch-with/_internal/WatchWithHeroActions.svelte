<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import SendIcon from "$lib/components/icons/SendIcon.svelte";
  import { useShareFriends } from "$lib/features/social-hub/useShareFriends.ts";
  import { useShareSheet } from "$lib/features/social-hub/useShareSheet.ts";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { toSendLabel } from "./toSendLabel.ts";
  import type { WatchWithHeroProps } from "./WatchWithHeroProps.ts";

  const { media, people }: Pick<WatchWithHeroProps, "media" | "people"> =
    $props();

  const { open } = useShareSheet();
  const { friends: receivers, isLoading, isError } = useShareFriends();

  const isUnchecked = $derived($isLoading || $isError);
  const recipients = $derived(
    isUnchecked
      ? people
      : people.filter(({ id }) =>
          $receivers.some(({ user }) => user.id === id),
        ),
  );
  const sendText = $derived(
    toSendLabel({
      names: recipients.map(({ name }) => name),
      groupSize: people.length,
    }),
  );

  const send = () =>
    open({
      title: media.title,
      url: UrlBuilder.media(media.type, media.slug),
      image: media.poster.url.medium,
      source: { id: "watch-with", type: media.type },
      friendIds: recipients.map(({ id }) => id),
    });
</script>

<div class="trakt-watch-with-hero-actions">
  {#if recipients.length > 0}
    <div class="actions-send">
      <Button
        label={sendText}
        color="purple"
        style="outline"
        size="small"
        text="none"
        onclick={send}
      >
        {sendText}
        {#snippet icon()}<SendIcon />{/snippet}
      </Button>
    </div>
  {/if}
  <WatchlistAction
    style="action"
    title={media.title}
    type={media.type}
    {media}
  />
</div>

<style>
  .trakt-watch-with-hero-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-width: 0;

    .actions-send {
      display: grid;
      grid-template-columns: minmax(0, max-content);
      min-width: 0;
    }
  }
</style>
