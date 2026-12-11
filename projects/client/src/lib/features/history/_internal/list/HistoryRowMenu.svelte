<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import HistoryPlayMenuHeading from "../menu/HistoryPlayMenuHeading.svelte";
  import HistoryPlayMenuHost from "../menu/HistoryPlayMenuHost.svelte";
  import type { HistoryPlayMenuItemId } from "../menu/HistoryPlayMenuItemId.ts";
  import { toHistoryPlayHeading } from "../menu/toHistoryPlayHeading.ts";
  import type { HistoryMenuTarget } from "./HistoryMenuTarget.ts";

  const {
    target,
    inlineItems,
  }: {
    target: HistoryMenuTarget;
    inlineItems?: ReadonlyArray<HistoryPlayMenuItemId>;
  } = $props();

  const first = $derived(target.entries.at(0));
  const title = $derived(toHistoryPlayHeading(target.entries).title);
</script>

{#snippet heading()}
  <HistoryPlayMenuHeading entries={target.entries} />
{/snippet}

{#if first}
  <PopupMenu
    label={m.button_label_popup_menu({ title })}
    {title}
    {heading}
  >
    {#snippet items()}
      <RenderFor audience="authenticated">
        <HistoryPlayMenuHost entries={target.entries} {inlineItems} />
      </RenderFor>
    {/snippet}
  </PopupMenu>
{/if}
