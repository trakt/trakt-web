<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import SendIcon from "$lib/components/icons/SendIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { useSendShares } from "../useSendShares";
  import { useShareFriends } from "../useShareFriends";
  import FriendPicker from "./FriendPicker.svelte";
  import { MAX_FRIENDS_PER_SEND } from "./MAX_FRIENDS_PER_SEND";
  import { toSendButtonLabel } from "./toSendButtonLabel";

  const { path, onClose }: { path: string; onClose: () => void } = $props();

  const { friends, isLoading } = useShareFriends();
  const { sendShares, isSending } = useSendShares();

  let selectedIds = $state<ReadonlyArray<number>>([]);

  const candidates = $derived($friends.map(({ user }) => user));
  const selected = $derived(
    candidates.filter(({ id }) => selectedIds.includes(id)),
  );
  const isAtMax = $derived(selected.length >= MAX_FRIENDS_PER_SEND);
  const hasPicker = $derived($isLoading || candidates.length > 0);

  const toggle = (friend: UserProfile) => {
    selectedIds = selectedIds.includes(friend.id)
      ? selectedIds.filter((id) => id !== friend.id)
      : [...selectedIds, friend.id];
  };

  const send = async () => {
    const isSent = await sendShares({ url: path, friends: selected });
    if (isSent) onClose();
  };
</script>

<section class="trakt-send-to-friends">
  {#if hasPicker}
    <div class="send-header">
      <p class="secondary">
        {#if !$isLoading}
          {m.text_send_to_friends_selected({
            count: selected.length,
            total: candidates.length,
          })}
        {/if}
      </p>
      <p class="secondary small">{m.text_send_to_friends_vip_note()}</p>
    </div>
  {/if}

  <FriendPicker
    friends={candidates}
    isLoading={$isLoading}
    {selectedIds}
    isDisabled={$isSending}
    {isAtMax}
    onToggle={toggle}
  />

  {#if isAtMax}
    <p class="secondary small">
      {m.text_send_to_friends_max({ limit: MAX_FRIENDS_PER_SEND })}
    </p>
  {/if}

  {#if hasPicker}
    <Button
      label={toSendButtonLabel(selected)}
      disabled={selected.length === 0 || $isSending}
      onclick={send}
    >
      {toSendButtonLabel(selected)}
      {#snippet icon()}
        <SendIcon />
      {/snippet}
    </Button>
  {/if}
</section>

<style>
  .trakt-send-to-friends {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    .send-header {
      display: flex;
      flex-direction: column;
      gap: var(--gap-micro);
    }
  }
</style>
