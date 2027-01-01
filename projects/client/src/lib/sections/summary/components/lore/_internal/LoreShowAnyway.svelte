<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import EyeIcon from "$lib/components/icons/EyeIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { name, onclick }: { name: string; onclick: () => void } = $props();
</script>

<span class="trakt-lore-show-anyway">
  <Button
    label={m.button_label_lore_show_anyway({ name })}
    style="outline"
    color="default"
    size="small"
    text="none"
    {onclick}
  >
    {m.button_text_lore_show_anyway()}
    {#snippet icon()}
      <EyeIcon />
    {/snippet}
  </Button>
</span>

<style lang="scss">
  .trakt-lore-show-anyway {
    display: flex;
    flex-shrink: 0;

    :global(.trakt-button) {
      min-height: var(--ni-44);
    }
  }
</style>
