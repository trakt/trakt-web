<script lang="ts">
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";

  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import CardActionBar from "$lib/components/card/CardActionBar.svelte";
  import CardCover from "$lib/components/card/CardCover.svelte";
  import LandscapeCard from "$lib/components/media/card/LandscapeCard.svelte";
  import AirDateTag from "$lib/components/media/tags/AirDateTag.svelte";
  import { CalendarTagIntlProvider } from "./_internal/CalendarTagIntlProvider";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import HoverStripEdge from "$lib/sections/lists/components/HoverStripEdge.svelte";
  import MediaHoverStrip from "$lib/sections/lists/components/MediaHoverStrip.svelte";
  import type { MediaCardProps } from "$lib/sections/lists/components/models/MediaCardProps";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import CoreMenuActions from "$lib/sections/media-actions/share/CoreMenuActions.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { toTranslatedType } from "$lib/utils/formatting/string/toTranslatedType";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { Snippet } from "svelte";
  import { AnalyticsEvent } from "../analytics/events/AnalyticsEvent";
  import { useTrack } from "../analytics/useTrack";

  type CalendarMediaCardProps = Pick<MediaCardProps, "type" | "media"> & {
    popupActions?: Snippet;
    source?: string;
  };

  const {
    type,
    media,
    popupActions: externalPopupActions,
    source = "calendar",
  }: CalendarMediaCardProps = $props();

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);

  /*
    FIXME:
    This should not be a separate component. Align concepts,
    terminology and props between EpisodeItem and DefaultMediaItem.
  */
</script>

{#snippet tag()}
  <div class="trakt-media-tag">
    <AirDateTag i18n={CalendarTagIntlProvider} airDate={media.airDate} type="tag" />
  </div>
{/snippet}

{#snippet popupActions()}
  {#if externalPopupActions}
    {@render externalPopupActions()}
  {:else}
    <HoverStripEdge edge="start" />
    <MarkAsWatchedAction
      style="dropdown-item"
      title={media.title}
      type={media.type}
      {media}
    />
    <WatchlistAction
      style="dropdown-item"
      title={media.title}
      type={media.type}
      {media}
    />
    <CoreMenuActions
      title={media.title}
      source={`${source}-menu`}
      listTarget={{ type: media.type, media }}
      shareTarget={{ type: media.type, slug: media.slug }}
    />
  {/if}
{/snippet}

{#snippet cover()}
  <CardCover
    title={media.title}
    src={media.cover.url.thumb}
    alt={m.image_alt_media_poster({ title: media.title })}
    --color-card-cover-shadow={media.colors?.[1]}
    {tag}
  />
{/snippet}

{#snippet card(
  coverWrapper?: Snippet<[Snippet]>,
  actionsWrapper?: Snippet<[Snippet]>,
)}
  <LandscapeCard>
    <RenderFor audience="authenticated">
      <CardActionBar>
        {#snippet actions()}
          <PopupMenu
            label={m.button_label_popup_menu({ title: media.title })}
            title={media.title}
          >
            {#snippet items()}
              {@render popupActions()}
            {/snippet}
          </PopupMenu>
        {/snippet}
      </CardActionBar>
    </RenderFor>

    {@render actionsWrapper?.(popupActions)}

    <Link
      focusable={false}
      href={UrlBuilder.media(type, media.slug)}
      onclick={() => track({ source, type })}
    >
      {#if coverWrapper}
        {@render coverWrapper(cover)}
      {:else}
        {@render cover()}
      {/if}
    </Link>

    <CardFooter>
      <Link href={UrlBuilder.media(media.type, media.slug)}>
        <p class="trakt-card-title ellipsis">
          {media.title}
        </p>
      </Link>
      <p class="trakt-card-subtitle ellipsis">
        {toTranslatedType(media.type)}
      </p>
    </CardFooter>
  </LandscapeCard>
{/snippet}

<MediaHoverStrip {media} children={card} />

<style>
  .trakt-media-tag {
    width: 100%;

    display: flex;
    align-items: center;

    gap: var(--gap-micro);

    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
  }
</style>
