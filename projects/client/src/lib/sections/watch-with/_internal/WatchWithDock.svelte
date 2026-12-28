<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { href, onFind }: { href: string; onFind: () => void } = $props();
</script>

<div class="trakt-watch-with-dock">
  <Button
    {href}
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
    display: grid;
    width: 100%;
  }
</style>
