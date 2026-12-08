<script lang="ts">
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { variant = "hub" }: { variant?: "hub" | "titles" } = $props();
</script>

<div class="trakt-social-empty">
  <span class="empty-mark"><FriendsIcon /></span>
  {#if variant === "titles"}
    <h2>{m.text_share_titles_empty_received_title()}</h2>
    <p class="secondary">{m.text_share_titles_empty_received_description()}</p>
  {:else}
    <h2>{m.text_share_empty_title()}</h2>
    <p class="secondary">{m.text_share_empty_description()}</p>
    <p class="small secondary">{m.text_share_empty_vip_hint()}</p>
  {/if}
</div>

<style>
  .trakt-social-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-s);

    padding-block: var(--ni-48);
    text-align: center;

    .empty-mark {
      display: flex;
      align-items: center;
      justify-content: center;

      width: var(--ni-64);
      height: var(--ni-64);
      border-radius: 50%;

      background-color: var(--color-card-background);

      :global(svg) {
        width: var(--ni-32);
        height: var(--ni-32);
      }
    }

    p {
      max-width: var(--ni-320);
    }
  }
</style>
