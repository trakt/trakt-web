<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import SummaryHeaderLabel from "../../../header-kit/SummaryHeaderLabel.svelte";
  import { toProgressOutlook } from "./toProgressOutlook.ts";

  /*
    The Progress column's body: what to watch next - its number, name and a
    mark-watched beside it - then the episode seen last - its number, name and
    synopsis - as a way back into where the story stands. How far through the
    show the viewer is already sits on the column's subline.
  */
  /*
    `compact` is the phone and tablet Progress block: a 44px mark-watched,
    and a synopsis clamped at three lines instead of filling the column.
  */
  const {
    progress,
    show,
    compact = false,
  }: {
    progress: EpisodeProgressEntry;
    show: { id: number; title: string; slug: string };
    compact?: boolean;
  } = $props();

  const outlook = $derived(toProgressOutlook(progress));

  /*
    The synopsis takes whatever height the strip's tallest column leaves it
    and shows as many whole lines as fit there. Its box never grows with its
    text (see `contain: size`), so resizing it to clamp cannot loop.
  */
  const fitLines = (node: HTMLElement) => {
    const observer = new ResizeObserver(([entry]) => {
      const lineHeight = parseFloat(getComputedStyle(node).lineHeight);
      if (!entry || !lineHeight) return;

      const lines = Math.max(
        1,
        Math.floor(entry.contentRect.height / lineHeight),
      );
      node.style.setProperty("--previous-overview-lines", String(lines));
    });

    observer.observe(node);
    return () => observer.disconnect();
  };
</script>

<div class="trakt-summary-header-up-next" data-compact={compact || undefined}>
  {#if outlook.next}
    <div class="up-next-row">
      <div class="up-next-text">
        <SummaryHeaderLabel text={outlook.next.kicker} />
        <span class="up-next-episode" dir="auto">{outlook.next.label}</span>
      </div>

      <MarkAsWatchedAction
        mode="hybrid"
        style="action"
        type="episode"
        size={compact ? "normal" : "small"}
        title={outlook.next.episode}
        {show}
        media={progress}
      />
    </div>
  {/if}

  {#if outlook.previous}
    <div class="previous-row">
      <Link
        color="inherit"
        href={UrlBuilder.episodeDrawer(
          show.slug,
          outlook.previous.season,
          outlook.previous.number,
        )}
      >
        <SummaryHeaderLabel text={outlook.previous.kicker} />

        <span class="previous-heading">
          <span class="previous-title" dir="auto">{outlook.previous.title ?? ""}</span>
          <span class="previous-caret" aria-hidden="true">
            <CaretRightIcon />
          </span>
        </span>

        {#if outlook.previous.overview}
          <span class="previous-overview-slot" {@attach !compact && fitLines}>
            <span class="previous-overview" dir="auto">{outlook.previous.overview}</span>
          </span>
        {/if}
      </Link>
    </div>
  {/if}
</div>

<style lang="scss">
  /*
    Grows to the bottom of the column, which the strip stretches to its
    tallest neighbour - that height is the synopsis's budget.
  */
  .trakt-summary-header-up-next {
    /*
      The small mark-watched's footprint. The Previously caret gets a slot
      this wide, so the check and the caret share one centre line.
    */
    --up-next-mark-width: var(--ni-28);

    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap, var(--ni-12));

    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
  }

  .up-next-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    min-height: var(--summary-header-row-height, var(--ni-44));
    box-sizing: border-box;
  }

  .up-next-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);

    flex: 1;
    min-width: 0;
  }

  /* Sized on the span: the global sheet sets every bare span to 14px. */
  .up-next-episode {
    text-align: -webkit-match-parent;
    text-align: match-parent;

    font-size: var(--ni-16);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);

    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .previous-row {
    /* A shade towards the title: brighter on dark, deeper on light. */
    --previous-overview-lift: color-mix(
      in srgb,
      var(--color-text-quiet) 60%,
      var(--color-text-primary)
    );

    display: flex;
    flex-direction: column;

    flex: 1 1 auto;
    min-height: 0;
  }

  /*
    The whole row is the way in, with no box of its own: on hover the caret
    brightens and nudges, and the synopsis lifts a shade.
  */
  .previous-row :global(a) {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);

    flex: 1 1 auto;
    min-height: var(--summary-header-row-height, var(--ni-44));
    box-sizing: border-box;

    text-decoration: none;
  }

  .previous-row:has(:global(:focus-visible)) {
    .previous-caret {
      opacity: 0.9;
    }

    .previous-overview {
      color: var(--previous-overview-lift);
    }
  }

  @media (hover: hover) and (pointer: fine) {
    .previous-row:hover {
      .previous-caret {
        opacity: 0.9;
      }

      .previous-overview {
        color: var(--previous-overview-lift);
      }
    }
  }

  /* The caret rides the name's line, so a long synopsis never drags it down. */
  .previous-heading {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
  }

  .previous-title {
    flex: 1;
    min-width: 0;

    /* API text keeps its own direction; its lines still align with the page. */
    text-align: -webkit-match-parent;
    text-align: match-parent;

    font-size: var(--font-size-text);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);

    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /*
    The slot takes the leftover height; the text inside is clamped to the
    whole lines that fit, so its own box ends on the last full line and no
    sliver of the next one shows under the ellipsis.
  */
  .previous-overview-slot {
    flex: 1 1 0;
    min-height: var(--ni-16);
    contain: size;
    overflow: hidden;

    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
  }

  /*
    No page-side alignment here: on a clamped line Chrome drops the ellipsis
    when the text is aligned against its own direction.
  */
  .previous-overview {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--previous-overview-lines, 1);
    line-clamp: var(--previous-overview-lines, 1);
    overflow: hidden;

    font-size: inherit;
    line-height: inherit;
  }

  /*
    Two classes deep on purpose: Link sets every span inside it to inherit
    its colour, which would turn the label and the synopsis white.
  */
  .previous-row {
    :global(.trakt-summary-header-label) {
      color: var(--summary-header-label-color, var(--color-text-quiet));
    }

    .previous-overview {
      color: var(--color-text-quiet);
      transition: color var(--transition-increment) ease-out;
    }
  }

  /*
    The section header's caret: the label's size, quiet until hovered,
    centred in a slot as wide as the check above it.
  */
  .previous-caret {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--up-next-mark-width);

    font-size: var(--font-size-text-small);
    color: var(--color-text-primary);
    opacity: 0.55;
    transition: opacity var(--transition-increment) ease-out;

    :global(svg) {
      height: 1em;
      width: auto;
    }
  }

  .trakt-summary-header-up-next[data-compact] {
    --up-next-mark-width: var(--ni-44);
    --summary-header-row-height: var(--ni-48);

    :global(.trakt-summary-header-label) {
      font-weight: 800;
    }

    /* ActionButton's normal size is 40; the brief's target is 44. */
    .up-next-row :global(.trakt-action-button) {
      --button-size: var(--ni-44);
    }

    .previous-title {
      font-size: var(--ni-16);
    }

    /* Three lines at its own height, not whatever the column leaves over. */
    .previous-overview-slot {
      flex: none;
      contain: none;

      font-size: calc(var(--ni-12) + var(--ni-1));
      line-height: var(--ni-18);
    }

    .previous-overview {
      --previous-overview-lines: 3;
    }
  }
</style>
