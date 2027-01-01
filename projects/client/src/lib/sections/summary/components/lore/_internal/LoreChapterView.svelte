<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { toLoreCopy } from "../../movie-lore/toLoreCopy.ts";
  import LoreEntryView from "./LoreEntryView.svelte";
  import type { LoreChapterViewProps } from "./LoreChapterViewProps.ts";

  const { chapter, source, type, onStory }: LoreChapterViewProps = $props();

  const hiddenCount = $derived(
    chapter.isLocked ? chapter.entryCount - chapter.entries.length : 0,
  );

  const hasStory = $derived(!chapter.isLocked && chapter.entries.length > 0);

  const focusOnOpen = (element: HTMLElement) => {
    element.focus({ preventScroll: true });
  };
</script>

<section
  class="trakt-lore-chapter-view"
  data-variant={chapter.form}
  aria-label={chapter.title}
  tabindex="-1"
  use:focusOnOpen
>
  {#if hasStory}
    <span class="lore-story-open">
      <Button
        label={m.button_text_lore_view_as_story()}
        style="outline"
        color="default"
        size="small"
        text="none"
        onclick={onStory}
      >
        {m.button_text_lore_view_as_story()}
        {#snippet icon()}
          <PlayArrowIcon />
        {/snippet}
      </Button>
    </span>
  {/if}

  <div class="chapter-entries">
    {#each chapter.entries as entry, index (entry.key)}
      <LoreEntryView {entry} {index} {source} form={chapter.form} />
    {/each}
  </div>

  {#if hiddenCount > 0}
    <UpsellCta
      source={toLoreCopy(type).upsellSource}
      title={toPluralMessage(
        hiddenCount,
        m.text_lore_more_with_vip_one,
        m.text_lore_more_with_vip_other,
      )}
    >
      {m.text_lore_upsell()}
    </UpsellCta>
  {/if}
</section>

<style lang="scss">
  .trakt-lore-chapter-view {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    outline: none;

    .lore-story-open {
      display: flex;

      :global(.trakt-button) {
        min-height: var(--ni-44);
      }
    }

    .chapter-entries {
      display: flex;
      flex-direction: column;
      gap: var(--ni-28);
    }

    &[data-variant="notes"] .chapter-entries,
    &[data-variant="compare"] .chapter-entries {
      gap: 0;

      > :global(*) {
        padding-block: var(--ni-20);
        border-block-start: var(--border-thickness-xxs) solid
          color-mix(in srgb, var(--color-text-primary) 10%, transparent);
      }

      > :global(:first-child) {
        padding-block-start: 0;
        border-block-start: 0;
      }
    }

    &[data-variant="readings"] .chapter-entries {
      gap: var(--gap-m);
    }
  }
</style>
