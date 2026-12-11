<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage.ts";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { toDatedMovieSubtitle } from "$lib/sections/lists/components/_internal/toDatedMovieSubtitle.ts";
  import RateAction from "$lib/sections/media-actions/rating/RateAction.svelte";
  import { EPISODE_COVER_PLACEHOLDER } from "$lib/utils/assets";
  import { episodeActivityTitle } from "$lib/utils/intl/episodeActivityTitle";
  import { episodeSubtitle } from "$lib/utils/intl/episodeSubtitle.ts";
  import { toDottedSubtitle } from "$lib/utils/intl/toDottedSubtitle.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { Snippet } from "svelte";
  import type { HistoryPlayMenuItemId } from "../menu/HistoryPlayMenuItemId.ts";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";
  import type { HistoryMenuTarget } from "./HistoryMenuTarget.ts";
  import HistoryRowCommentCount from "./HistoryRowCommentCount.svelte";
  import HistoryRowFriends from "./HistoryRowFriends.svelte";
  import HistoryRowImage from "./HistoryRowImage.svelte";
  import HistoryRowMenu from "./HistoryRowMenu.svelte";
  import HistoryRowNote from "./HistoryRowNote.svelte";
  import HistoryRowShell from "./HistoryRowShell.svelte";
  import HistoryRowTime from "./HistoryRowTime.svelte";
  import { toHistoryCommentsHref } from "./toHistoryCommentsHref.ts";
  import { toSocialTarget } from "./toSocialTarget.ts";

  const {
    entry,
    layout,
    note,
    isInGroup = false,
    onShare,
    onEditNote,
    menu,
  }: {
    entry: HistoryEntry;
    layout: HistoryLayout;
    note: string | Nil;
    isInGroup?: boolean;
    onShare: (entry: HistoryEntry) => void;
    onEditNote: (entry: HistoryEntry) => void;
    menu?: Snippet<[HistoryMenuTarget]>;
  } = $props();

  const episodeSrc = $derived(
    entry.type === "episode"
      ? useEpisodeSpoilerImage({
          episode: entry.episode,
          show: entry.show,
          variant: "activity",
        })
      : undefined,
  );

  const media = $derived.by(() => {
    if (entry.type === "episode") {
      return {
        title: entry.show.title,
        titleHref: UrlBuilder.show(entry.show.slug),
        imageHref: UrlBuilder.episodeDrawer(
          entry.show.slug,
          entry.episode.season,
          entry.episode.number,
        ),
        src: $episodeSrc ?? EPISODE_COVER_PLACEHOLDER,
        fallback: entry.show.cover.url.thumb,
        rateTitle: episodeActivityTitle(entry.episode),
      };
    }

    if (entry.type === "movie") {
      return {
        title: entry.movie.title,
        titleHref: UrlBuilder.movie(entry.movie.slug),
        imageHref: UrlBuilder.movie(entry.movie.slug),
        src: entry.movie.thumb.url,
        fallback: undefined,
        rateTitle: entry.movie.title,
      };
    }

    return null;
  });

  const rateTarget = $derived(
    entry.type === "episode"
      ? { type: "episode" as const, media: entry.episode, show: entry.show }
      : entry.type === "movie"
        ? { type: "movie" as const, media: entry.movie }
        : null,
  );

  const socialTarget = $derived(toSocialTarget(entry));
  const commentsHref = $derived(toHistoryCommentsHref(entry));
  const menuTarget = $derived<HistoryMenuTarget>({ entries: [entry] });

  const inlineItems = $derived.by((): ReadonlyArray<HistoryPlayMenuItemId> => {
    if (layout === "phone") return [];

    return commentsHref ? ["share", "note", "comment"] : ["share", "note"];
  });
</script>

{#snippet image()}
  {#if media}
    <HistoryRowImage
      src={media.src}
      fallback={media.fallback}
      alt={media.title}
      href={media.imageHref}
    />
  {/if}
{/snippet}

{#snippet text(isNear: boolean)}
  {#if media}
    <Link href={media.titleHref} underline="none">
      <p class="history-row-title ellipsis">{media.title}</p>
    </Link>

    <p class="history-row-subline secondary ellipsis">
      {#if entry.type === "episode"}
        <bdi dir="ltr">{toDottedSubtitle(episodeSubtitle(entry.episode))}</bdi>
        <Spoiler media={entry.episode} show={entry.show} type="episode">
          · {entry.episode.title}
        </Spoiler>
      {:else if entry.type === "movie"}
        <bdi dir="ltr">{toDatedMovieSubtitle(entry.movie)}</bdi>
      {/if}
    </p>

    <HistoryRowTime date={entry.watchedAt} />

    {#if isNear && socialTarget}
      <HistoryRowFriends
        targets={[socialTarget]}
        isShort={layout === "phone"}
      />
    {/if}

    {#if note}
      <HistoryRowNote {note} />
    {/if}
  {/if}
{/snippet}

{#snippet actions(isNear: boolean)}
  {#if media && rateTarget}
    <RenderFor audience="authenticated">
      <RateAction target={rateTarget} title={media.rateTitle} style="row" />
    </RenderFor>

    {#if commentsHref}
      <div class="history-row-secondary-action history-row-comments">
        <ActionButton
          label={m.label_history_row_comments({ title: media.title })}
          style="ghost"
          href={commentsHref}
        >
          <CommentIcon />
          {#if isNear}
            <HistoryRowCommentCount {entry} />
          {/if}
        </ActionButton>
      </div>
    {/if}

    <div class="history-row-secondary-action">
      <ActionButton
        label={m.label_history_row_share({ title: media.title })}
        style="ghost"
        onclick={() => onShare(entry)}
      >
        <ShareIcon />
      </ActionButton>
    </div>

    <div
      class="history-row-secondary-action history-row-note-action"
      data-has-note={note ? "true" : undefined}
    >
      <ActionButton
        label={note
          ? m.label_history_row_note_edit({ title: media.title })
          : m.label_history_row_note_add({ title: media.title })}
        style="ghost"
        onclick={() => onEditNote(entry)}
      >
        <NotesIcon />
      </ActionButton>
    </div>

    {#if menu}
      {@render menu(menuTarget)}
    {:else}
      <HistoryRowMenu target={menuTarget} {inlineItems} />
    {/if}
  {/if}
{/snippet}

<HistoryRowShell {layout} {isInGroup} {image} {text} {actions} />
