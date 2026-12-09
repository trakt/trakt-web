<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import CardActionBar from "$lib/components/card/CardActionBar.svelte";
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import LandscapeCard from "$lib/components/media/card/LandscapeCard.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { EpisodeActivityHistory } from "$lib/requests/queries/users/episodeActivityHistoryQuery.ts";
  import { EPISODE_COVER_PLACEHOLDER } from "$lib/utils/assets";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import HistoryPlayMenuHeading from "../menu/HistoryPlayMenuHeading.svelte";
  import HistoryPlayMenuHost from "../menu/HistoryPlayMenuHost.svelte";
  import { toEpisodeRangeLabel } from "../grouping/toEpisodeRangeLabel.ts";
  import HistoryCardFrame from "./HistoryCardFrame.svelte";
  import HistoryStackCountButton from "./HistoryStackCountButton.svelte";
  import HistoryStackPeek from "./HistoryStackPeek.svelte";
  import WatchTimeTag from "./WatchTimeTag.svelte";

  const {
    entries,
    stackKey,
    isOpen = false,
    onToggle,
  }: {
    entries: ReadonlyArray<EpisodeActivityHistory>;
    stackKey: string;
    isOpen?: boolean;
    onToggle: (event: MouseEvent) => void;
  } = $props();

  const newest = $derived(entries.at(0));
  const oldest = $derived(entries.at(-1));
  const layers = $derived(
    entries
      .slice(1, 3)
      .map((entry, index) => ({ entry, depth: (index + 1) as 1 | 2 }))
      .toReversed(),
  );
  const count = $derived(entries.length);

  const src = $derived(
    newest
      ? useEpisodeSpoilerImage({
          episode: newest.episode,
          show: newest.show,
          variant: "activity",
        })
      : undefined,
  );
</script>

{#snippet countAction()}
  <HistoryStackCountButton
    {count}
    {isOpen}
    {onToggle}
    toggleKey={stackKey}
  />
{/snippet}

{#snippet heading()}
  <HistoryPlayMenuHeading {entries} />
{/snippet}

{#if newest && oldest && src}
  {@const first = newest}
  {@const last = oldest}

  {#snippet coverTags()}
    <WatchTimeTag date={last.watchedAt} to={first.watchedAt} />
  {/snippet}

  {#snippet coverBadge()}
    <span class="history-stack-badge">
      {m.text_history_episode_count_other({ count })}
    </span>
  {/snippet}

  <HistoryCardFrame>
    <LandscapeCard>
      <CardActionBar>
        {#snippet actions()}
          <PopupMenu
            label={m.button_label_popup_menu({ title: first.show.title })}
            title={first.show.title}
            {heading}
          >
            {#snippet items()}
              <RenderFor audience="authenticated">
                <HistoryPlayMenuHost {entries} />
              </RenderFor>
            {/snippet}
          </PopupMenu>
        {/snippet}
      </CardActionBar>

      <div class="history-stack-cover">
        {#each layers as layer (layer.entry.key)}
          <HistoryStackPeek entry={layer.entry} depth={layer.depth} />
        {/each}

        <Link
          focusable={false}
          href={UrlBuilder.episodeDrawer(
            first.show.slug,
            first.episode.season,
            first.episode.number,
          )}
        >
          <CardCover
            title={first.show.title}
            src={$src ?? EPISODE_COVER_PLACEHOLDER}
            fallback={first.show.cover.url.thumb}
            alt={first.show.title}
            tag={coverTags}
            badge={coverBadge}
          />
        </Link>
      </div>

      <CardFooter action={countAction}>
        <Link href={UrlBuilder.show(first.show.slug)}>
          <p class="trakt-card-title ellipsis">{first.show.title}</p>
        </Link>
        <p class="trakt-card-subtitle ellipsis">
          <bdi dir="ltr">{toEpisodeRangeLabel(entries)}</bdi>
        </p>
      </CardFooter>
    </LandscapeCard>
  </HistoryCardFrame>
{/if}

<style>
  .history-stack-cover {
    position: relative;
  }

  .history-stack-cover .history-stack-badge {
    margin-inline-end: auto;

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

  @container (width < 220px) {
    .history-stack-cover .history-stack-badge {
      display: none;
    }
  }
</style>
