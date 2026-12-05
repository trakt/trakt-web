<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import type { ListItem } from "$lib/requests/models/ListItem";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { Snippet } from "svelte";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import EpisodeItem from "../../components/EpisodeItem.svelte";
  import ListItemNoteButton from "../../components/list-item-note/ListItemNoteButton.svelte";
  import ListItemNoteText from "../../components/list-item-note/ListItemNoteText.svelte";
  import SeasonItem from "../../components/SeasonItem.svelte";
  import PopupActions from "./PopupActions.svelte";
  import { toListedItemTitle } from "./toListedItemTitle";
  import { toListItemNoteTarget } from "./toListItemNoteTarget";

  const {
    listedItem,
    style,
    list,
    sortTag,
  }: {
    listedItem: ListItem;
    style: "summary" | "cover";
    list: MediaListSummary;
    sortTag?: Snippet;
  } = $props();

  const { user } = useUser();

  const note = $derived(listedItem.notes?.trim());

  const noteTarget = $derived(
    toListItemNoteTarget({
      list,
      listedItem,
      title: toListedItemTitle(listedItem),
      canEdit: list.user?.slug === $user.slug,
    }),
  );

  const commonProps = $derived({
    style,
    source: "user-list",
    sortTag,
    hoverNote: note ? hoverNote : undefined,
    topAction: note && noteTarget ? noteButton : undefined,
  });
</script>

{#snippet popupActions()}
  <PopupActions {list} {listedItem} />
{/snippet}

{#snippet hoverNote()}
  <ListItemNoteText notes={note ?? ""} />
{/snippet}

{#snippet noteButton()}
  {#if noteTarget}
    <ListItemNoteButton target={noteTarget} />
  {/if}
{/snippet}

{#if listedItem.type === "season"}
  <SeasonItem
    media={listedItem.entry.show}
    season={listedItem.entry.season}
    urlBuilder={() =>
      UrlBuilder.show(listedItem.entry.show.slug, {
        season: listedItem.entry.season.number,
      })}
    variant="list-item"
    {popupActions}
    {...commonProps}
  />
{:else if listedItem.type === "episode"}
  <EpisodeItem
    episode={listedItem.entry.episode}
    media={listedItem.entry.show}
    variant="list-item"
    {popupActions}
    {...commonProps}
  />
{:else}
  <DefaultMediaItem
    type={listedItem.type}
    media={listedItem.entry}
    canDeemphasize
    {popupActions}
    {...commonProps}
  />
{/if}
