<script lang="ts">
  import SendIcon from "$lib/components/icons/SendIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { toShortName } from "$lib/utils/profile/toShortName";
  import SendTitleDrawer from "./SendTitleDrawer.svelte";

  const {
    friend,
    sharedKeys,
    source,
  }: {
    friend: UserProfile;
    sharedKeys: ReadonlySet<string>;
    source: string;
  } = $props();

  let isOpen = $state(false);

  const name = $derived(toShortName(friend, [friend]));
</script>

<button
  type="button"
  class="trakt-send-title-bar"
  aria-haspopup="dialog"
  onclick={() => (isOpen = true)}
>
  <span class="bold ellipsis">{m.button_text_send_friend_title({ name })}</span>
  <SendIcon />
</button>

{#if isOpen}
  <SendTitleDrawer
    {friend}
    {sharedKeys}
    {source}
    onClose={() => (isOpen = false)}
  />
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-send-title-bar {
    all: unset;

    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-s);

    width: 100%;
    height: var(--ni-48);
    padding-inline: var(--ni-16);
    box-sizing: border-box;

    border-radius: var(--border-radius-pill);
    background-color: var(--color-background);
    box-shadow:
      inset 0 0 0 var(--border-thickness-xxs) var(--color-accent-purple),
      var(--shadow-base);

    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    transition: background-color var(--transition-increment) ease-in-out;

    span {
      min-width: 0;
    }

    :global(svg) {
      flex-shrink: 0;
      width: var(--ni-20);
      height: var(--ni-20);
      color: var(--color-accent-purple);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: var(--ni-2);
    }

    &:active {
      background-color: var(--color-card-background);
    }

    @include for-mouse {
      &:hover {
        background-color: var(--color-card-background);
      }
    }
  }
</style>
