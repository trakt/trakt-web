<script lang="ts">
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage.ts";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { EpisodeActivityHistory } from "$lib/requests/queries/users/episodeActivityHistoryQuery.ts";
  import { EPISODE_COVER_PLACEHOLDER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { Snippet } from "svelte";
  import { toEpisodeRangeLabel } from "../grouping/toEpisodeRangeLabel.ts";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";
  import HistoryStackCountButton from "../timeline/HistoryStackCountButton.svelte";
  import HistoryStackPeek from "../timeline/HistoryStackPeek.svelte";
  import type { HistoryMenuTarget } from "./HistoryMenuTarget.ts";
  import HistoryRowFriends from "./HistoryRowFriends.svelte";
  import HistoryRowImage from "./HistoryRowImage.svelte";
  import HistoryRowMenu from "./HistoryRowMenu.svelte";
  import HistoryRowShell from "./HistoryRowShell.svelte";
  import HistoryRowTime from "./HistoryRowTime.svelte";
  import { toSocialTarget } from "./toSocialTarget.ts";

  const {
    entries,
    stackKey,
    isOpen,
    layout,
    onToggle,
    menu,
  }: {
    entries: ReadonlyArray<EpisodeActivityHistory>;
    stackKey: string;
    isOpen: boolean;
    layout: HistoryLayout;
    onToggle: (event: MouseEvent) => void;
    menu?: Snippet<[HistoryMenuTarget]>;
  } = $props();

  const newest = $derived(entries.at(0));
  const oldest = $derived(entries.at(-1));
  const count = $derived(entries.length);
  const peekLayers = $derived(
    entries
      .slice(1, 3)
      .map((entry, index) => ({ entry, depth: (index + 1) as 1 | 2 }))
      .toReversed(),
  );

  const src = $derived(
    newest
      ? useEpisodeSpoilerImage({
          episode: newest.episode,
          show: newest.show,
          variant: "activity",
        })
      : undefined,
  );

  const targets = $derived(
    entries.flatMap((entry) => toSocialTarget(entry) ?? []),
  );

  const menuTarget = $derived<HistoryMenuTarget>({ entries });
</script>

{#if newest && oldest}
  {#snippet layers()}
    {#each peekLayers as layer (layer.entry.key)}
      <HistoryStackPeek entry={layer.entry} depth={layer.depth} />
    {/each}
  {/snippet}

  {#snippet badge()}
    <span class="history-row-stack-badge">
      {m.text_history_episode_count_other({ count })}
    </span>
  {/snippet}

  {#snippet image()}
    <HistoryRowImage
      src={$src ?? EPISODE_COVER_PLACEHOLDER}
      fallback={newest.show.cover.url.thumb}
      alt={newest.show.title}
      href={UrlBuilder.episodeDrawer(
        newest.show.slug,
        newest.episode.season,
        newest.episode.number,
      )}
      {layers}
      {badge}
    />
  {/snippet}

  {#snippet text(isNear: boolean)}
    <Link href={UrlBuilder.show(newest.show.slug)} underline="none">
      <p class="history-row-title ellipsis">{newest.show.title}</p>
    </Link>
    <p class="history-row-subline secondary ellipsis">
      <bdi dir="ltr">
        {toEpisodeRangeLabel(entries)} · {m.text_history_episode_count_other({
          count,
        })}
      </bdi>
    </p>
    <HistoryRowTime date={oldest.watchedAt} to={newest.watchedAt} />
    {#if isNear}
      <HistoryRowFriends {targets} isShort={layout === "phone"} />
    {/if}
  {/snippet}

  {#snippet actions()}
    <HistoryStackCountButton
      {count}
      {isOpen}
      variant="plain"
      toggleKey={stackKey}
      {onToggle}
    />
    {#if menu}
      {@render menu(menuTarget)}
    {:else}
      <HistoryRowMenu target={menuTarget} />
    {/if}
  {/snippet}

  <HistoryRowShell {layout} isStack {image} {text} {actions} />
{/if}

<style>
  .history-row-stack-badge {
    box-sizing: border-box;
    height: var(--ni-20);
    padding-inline: var(--ni-8);

    display: inline-flex;
    align-items: center;

    border-radius: var(--border-radius-pill);
    background-color: var(--color-history-chip-active-background);
    color: var(--color-history-chip-active-foreground);

    font-size: var(--font-size-tag);
    font-weight: 800;
    line-height: var(--ni-14);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
  }
</style>
