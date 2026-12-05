<script lang="ts">
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ListItemNoteTarget } from "$lib/features/notes/models/ListItemNoteTarget";
  import { useListItemNoteDrawer } from "$lib/features/notes/useListItemNoteDrawer";

  const { target }: { target: ListItemNoteTarget } = $props();

  const { open } = useListItemNoteDrawer();

  const label = $derived(
    target.canEdit
      ? m.button_label_edit_list_item_note({ title: target.title })
      : m.button_label_read_note({ title: target.title }),
  );
</script>

<button
  type="button"
  class="trakt-list-item-note-button"
  aria-label={label}
  onclick={() => open(target)}
>
  <NotesIcon />
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-item-note-button {
    all: unset;
    -webkit-tap-highlight-color: transparent;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    width: var(--ni-32);
    height: var(--ni-32);

    border-radius: var(--border-radius-m);
    color: var(--color-card-top-action, var(--color-text-primary));
    filter: var(--filter-card-top-action, none);
    cursor: pointer;
    pointer-events: auto;

    transition: var(--transition-increment) ease-in-out;
    transition-property: color, background-color, filter;

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
      outline-offset: var(--ni-2);
    }

    @include for-mouse() {
      &:hover {
        color: var(
          --color-card-top-action-hover,
          var(--color-card-top-action, var(--color-text-primary))
        );
        background-color: var(
          --color-card-top-action-hover-background,
          color-mix(in srgb, var(--color-foreground) 10%, transparent)
        );
        filter: none;
      }
    }
  }
</style>
