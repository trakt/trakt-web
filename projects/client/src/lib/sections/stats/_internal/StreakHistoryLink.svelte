<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";

  const { disabled, onclick }: { disabled: boolean; onclick: () => void } =
    $props();
</script>

<div class="trakt-streak-history-link">
  <Link
    href={UrlBuilder.history.home()}
    label={m.link_label_streak_history()}
    color="inherit"
    {disabled}
    {onclick}
  >
    <span class="history-text">{m.list_title_history()}</span>
    <span class="history-caret">
      <CaretRightIcon />
    </span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-history-link {
    flex: none;

    :global(.trakt-link) {
      box-sizing: border-box;
      height: var(--ni-44);
      padding-inline: var(--ni-16) var(--ni-14);

      display: flex;
      align-items: center;
      gap: var(--ni-6);

      border-radius: var(--border-radius-pill);
      text-decoration: none;
      white-space: nowrap;
      color: var(--color-text-primary);

      transition: background-color var(--transition-increment) ease;
    }

    :global(.trakt-link:focus-visible) {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 10%,
        transparent
      );
    }

    @include for-mouse {
      :global(.trakt-link:hover) {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 6%,
          transparent
        );
      }
    }
  }

  .history-text {
    @include label;
    margin-inline-end: calc(-1 * var(--tracking-label));
  }

  .history-caret {
    display: flex;
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }
</style>
