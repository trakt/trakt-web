<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import DefaultMediaPopupActions from "$lib/sections/lists/components/DefaultMediaPopupActions.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useLoreEntry } from "../useLoreEntry.ts";
  import type { WatchFirstTitle } from "../WatchFirstTitle.ts";

  const { title }: { title: Pick<WatchFirstTitle, "type" | "item"> } = $props();

  const entry = useLoreEntry(
    fromRune(() => ({ type: title.type, slug: title.item.slug })),
  );
</script>

<span class="trakt-movie-lore-title-menu" data-type={title.type}>
  {#if $entry}
    {@const media = $entry}
    <PopupMenu
      label={m.button_label_popup_menu({ title: title.item.title })}
      mode="standalone"
      title={title.item.title}
    >
      {#snippet items()}
        <DefaultMediaPopupActions {media} source="movie-lore" />
      {/snippet}
    </PopupMenu>
  {/if}
</span>

<style lang="scss">
  .trakt-movie-lore-title-menu {
    display: flex;
    flex-shrink: 0;
    width: var(--ni-24);
    height: var(--ni-24);

    &[data-type="movie"] {
      align-items: center;
      justify-content: center;
    }
  }
</style>
