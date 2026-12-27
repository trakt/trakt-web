<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { MAX_WATCH_WITH_FRIENDS } from "./MAX_WATCH_WITH_FRIENDS.ts";
  import type { WatchWithDockProps } from "./WatchWithDockProps.ts";

  const { count, findHref, onFind }: WatchWithDockProps = $props();

  const line = $derived.by(() => {
    const limit = MAX_WATCH_WITH_FRIENDS;

    if (count === 0) return m.text_watch_with_pick_prompt({ limit });
    if (count >= limit) return m.text_watch_with_max({ limit });

    return m.text_watch_with_picked({ count, limit });
  });
</script>

<div class="trakt-watch-with-dock">
  <p class="small secondary">{line}</p>
  <Button
    href={count > 0 ? findHref : undefined}
    disabled={count === 0}
    color="purple"
    style="outline"
    label={m.button_text_watch_with_find()}
    onclick={onFind}
  >
    {m.button_text_watch_with_find()}
  </Button>
</div>

<style>
  .trakt-watch-with-dock {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    width: 100%;
    text-align: center;
  }
</style>
