<script lang="ts">
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import type { WatchWithMessageProps } from "./WatchWithMessageProps.ts";

  const { title, description, mark, action }: WatchWithMessageProps = $props();
</script>

<div class="trakt-watch-with-message" role="status">
  {#if mark}
    {@render mark()}
  {:else}
    <span class="message-mark"><FriendsIcon /></span>
  {/if}
  <h2>{title}</h2>
  <p class="secondary">{description}</p>
  {@render action?.()}
</div>

<style>
  .trakt-watch-with-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-s);

    margin-block: auto;
    padding-block: var(--ni-48);
    text-align: center;

    .message-mark {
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
