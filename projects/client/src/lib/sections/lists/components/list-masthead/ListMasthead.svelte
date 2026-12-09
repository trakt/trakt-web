<script lang="ts">
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";
  import MarkdownText from "$lib/sections/components/markdown/MarkdownText.svelte";
  import ClampedText from "$lib/components/text/ClampedText.svelte";
  import SummaryHeaderTitle from "$lib/sections/summary/components/header-kit/SummaryHeaderTitle.svelte";
  import SummaryHeaderKicker from "$lib/sections/summary/components/media/header/_internal/SummaryHeaderKicker.svelte";
  import { toHumanLongDate } from "$lib/utils/formatting/date/toHumanLongDate.ts";
  import ListMastheadActions from "./ListMastheadActions.svelte";
  import ListMastheadBackdrop from "./ListMastheadBackdrop.svelte";
  import ListMastheadMeta from "./ListMastheadMeta.svelte";
  import ListMastheadPosters from "./ListMastheadPosters.svelte";
  import { toListMastheadPosters } from "./toListMastheadPosters.ts";

  const {
    list,
    variant,
  }: { list: MediaListSummary; variant: "user" | "official" } = $props();

  const posters = $derived(toListMastheadPosters(list.posters));
  const hasPosters = $derived(posters.middle != null);

  const kicker = $derived(
    variant === "official"
      ? m.text_list_masthead_kicker_official()
      : m.text_list_masthead_kicker_list(),
  );

  const updated = $derived(
    m.text_list_masthead_updated({
      date: toHumanLongDate(list.updatedAt, languageTag()),
    }),
  );
</script>

<article
  class="trakt-list-masthead"
  data-has-posters={hasPosters}
>
  {#if posters.middle}
    <div class="masthead-backdrop">
      <ListMastheadBackdrop src={posters.middle.url.medium} />
    </div>
  {/if}

  <div class="masthead-content">
    <div class="masthead-fan">
      <ListMastheadPosters {posters} name={list.name} />
    </div>

    <div class="masthead-kicker">
      <SummaryHeaderKicker {kicker} status={updated} variant="inline" />
    </div>

    <SummaryHeaderTitle title={list.name} />

    <div class="masthead-meta">
      <ListMastheadMeta {list} showOwner={variant === "user"} />
    </div>

    {#if list.description}
      <div class="masthead-deck">
        <ClampedText
          label={m.button_label_read_more()}
          lineCount={2}
          as="div"
        >
          <MarkdownText text={list.description} />
        </ClampedText>
      </div>
    {/if}

    <div class="masthead-actions">
      <ListMastheadActions {list} />
    </div>
  </div>
</article>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "../../../summary/components/header-kit/backdropDissolve" as dissolve;

  .trakt-list-masthead {
    --poster-width: clamp(var(--ni-132), min(15vw, 22vh), var(--ni-200));
    --poster-height: calc(var(--poster-width) * 1.5);
    --poster-overhang: var(--ni-32);
    --backdrop-height: calc(var(--poster-height) - var(--poster-overhang));
    --backdrop-overlap: calc(-1 * var(--poster-height));

    --title-size-large: var(--ni-48);
    --title-size-medium: var(--ni-48);
    --title-size-small: var(--ni-48);
    --title-scale: 1;
    --title-measure: 24ch;

    position: relative;

    border-radius: var(--border-radius-l);
    background: var(--color-background);

    box-sizing: border-box;
    max-width: var(--list-inner-width);
    margin: calc(var(--gap-m) + var(--poster-overhang))
      var(--layout-distance-side) var(--gap-m);

    &::before {
      @include dissolve.masthead-stroke;
    }

    @include for-tablet-lg-and-below {
      --poster-width: var(--ni-180);
      --hero-top: var(--ni-48);
      --backdrop-height: calc(var(--poster-height) + var(--ni-80));
      --backdrop-overlap: calc(var(--hero-top) - var(--backdrop-height));

      --title-size-large: var(--ni-40);
      --title-size-medium: var(--ni-40);
      --title-size-small: var(--ni-40);

      margin-top: 0;
      border-radius: 0;
      background: transparent;

      &::before {
        display: none;
      }
    }

    @include for-tablet-sm-and-below {
      --poster-width: calc(var(--ni-132) + var(--ni-16));

      --title-size-large: calc(var(--ni-32));
      --title-size-medium: calc(var(--ni-32));
      --title-size-small: calc(var(--ni-32));
    }
  }

  .masthead-backdrop {
    height: var(--backdrop-height);

    overflow: hidden;
    border-start-start-radius: var(--border-radius-l);
    border-start-end-radius: var(--border-radius-l);

    @include for-tablet-lg-and-below {
      margin-block-start: calc(-1 * var(--content-offset-top, 0px));
      margin-inline: calc(-1 * var(--layout-distance-side));
      height: calc(var(--backdrop-height) + var(--content-offset-top, 0px));
      border-radius: 0;
    }
  }

  .masthead-content {
    position: relative;
    z-index: var(--layer-floating);

    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;

    width: 100%;
    max-width: var(--ni-1280);
    margin-inline: auto;
    box-sizing: border-box;

    padding: 0 clamp(var(--gap-m), 8vw, var(--ni-120)) var(--ni-32);

    @include for-tablet-lg-and-below {
      padding-inline: 0;
    }
  }

  .trakt-list-masthead[data-has-posters="true"] .masthead-content {
    margin-top: var(--backdrop-overlap);
  }

  .trakt-list-masthead[data-has-posters="false"] .masthead-content {
    padding-top: var(--gap-m);
  }

  .masthead-fan {
    display: flex;
    justify-content: center;

    max-width: 100%;
  }

  .masthead-kicker {
    display: flex;
    justify-content: center;

    margin-top: var(--ni-24);
  }

  .trakt-list-masthead
    .masthead-content
    :global(.trakt-summary-header-title) {
    margin: var(--ni-8) 0 0;

    font-weight: 800;
    line-height: 1.1;
  }

  .masthead-meta {
    margin-top: var(--ni-10);
  }

  .masthead-deck {
    max-width: var(--ni-640);
    margin-top: var(--ni-16);

    color: var(--color-text-secondary);
    text-align: start;
    text-wrap: pretty;

    :global(.trakt-clamped-text) {
      flex-direction: column;
      align-items: flex-start;
      gap: calc(var(--ni-4) * 2);
    }

    :global(.line-clamp-content) {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: var(--ni-22);

      @include for-tablet-sm-and-below {
        font-size: var(--ni-14);
        line-height: var(--ni-20);
      }
    }
  }

  .masthead-actions {
    display: flex;
    justify-content: center;

    max-width: 100%;
    margin-top: var(--ni-20);
  }
</style>
