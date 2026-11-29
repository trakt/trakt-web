<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { LoreShow } from "$lib/requests/models/LoreShow.ts";
  import DefaultMediaPopupActions from "$lib/sections/lists/components/DefaultMediaPopupActions.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useLoreShowEntry } from "../useLoreShowEntry.ts";

  const { show }: { show: LoreShow } = $props();

  const entry = useLoreShowEntry(fromRune(() => show.slug));
</script>

<span class="trakt-movie-lore-show-menu">
  {#if $entry}
    {@const media = $entry}
    <PopupMenu
      label={m.button_label_popup_menu({ title: show.title })}
      mode="standalone"
      title={show.title}
    >
      {#snippet items()}
        <DefaultMediaPopupActions {media} />
      {/snippet}
    </PopupMenu>
  {/if}
</span>

<style lang="scss">
  .trakt-movie-lore-show-menu {
    display: flex;
    flex-shrink: 0;
    width: var(--ni-24);
    height: var(--ni-24);
  }
</style>
