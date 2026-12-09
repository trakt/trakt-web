<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirUnfinishedShow } from "../extended/YirUnfinishedShow";

  const {
    shows,
    solo = false,
  }: {
    shows: ReadonlyArray<YirUnfinishedShow>;
    solo?: boolean;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.YirResume);
  const trackResume = () => track({ scene: "unfinished" });

  const progress = ({ completed, total }: YirUnfinishedShow) =>
    `${Math.min(100, (completed / Math.max(total, 1)) * 100)}%`;
</script>

{#if shows.length > 0}
  <section class="yir-unfinished" data-solo={solo}>
    <span class="yir-unfinished-kicker" data-reveal>{m.yir_2026_report_unfinished_kicker()}</span>

    <ol class="yir-unfinished-list">
      {#each shows as show, position (show.key)}
        <li data-reveal style:--d="calc(var(--yir-beat) * {position + 1})">
          <Link href={UrlBuilder.show(show.slug)} color="inherit" onclick={trackResume}>
            <CrossOriginImage src={show.poster} alt={show.title} />
          </Link>
          <div class="yir-unfinished-body">
            <Link href={UrlBuilder.show(show.slug)} color="inherit" onclick={trackResume}>
              <span data-hover-line class="yir-unfinished-title">{show.title}</span>
            </Link>
            <b class="yir-unfinished-next">
              {m.yir_2026_report_unfinished_next({
                season: formatNumber(show.season),
                episode: formatNumber(show.episode),
              })}
            </b>
            <span
              class="yir-unfinished-bar"
              role="img"
              aria-label={m.yir_2026_report_unfinished_progress({
                completed: formatNumber(show.completed),
                total: formatNumber(show.total),
              })}
              style:--progress={progress(show)}
            ></span>
            <span class="yir-unfinished-since">
              {m.yir_2026_report_unfinished_since({
                date: toHumanShortDate(show.lastWatchedAt, languageTag()),
              })}
            </span>
          </div>
        </li>
      {/each}
    </ol>

    <div data-reveal style:--d="calc(var(--yir-beat) * {shows.length + 2})">
      <Link href={UrlBuilder.progress("me")} color="inherit" onclick={trackResume}>
        <span data-hover-line class="yir-unfinished-link">
          {m.yir_2026_report_unfinished_link()}
        </span>
      </Link>
    </div>
  </section>
{/if}

<style lang="scss">
  .yir-unfinished {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    min-width: 0;
  }

  .yir-unfinished-kicker {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-unfinished-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ni-24);
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      display: flex;
      gap: var(--ni-16);
      align-items: flex-start;
    }

    :global(img) {
      display: block;
      flex: none;
      width: var(--ni-96);
      aspect-ratio: 2 / 3;
      object-fit: cover;
      border-radius: var(--border-radius-s);
      box-shadow: 0 var(--ni-16) var(--ni-32)
        color-mix(in srgb, var(--color-shadow) 35%, transparent);
    }
  }

  .yir-unfinished[data-solo="true"] .yir-unfinished-list {
    @container (min-width: 768px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ni-32);
    }
  }

  .yir-unfinished-body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ni-8);
    min-width: 0;
    width: 100%;
  }

  .yir-unfinished-title {
    font-family: var(--yir-font-display);
    font-size: var(--font-size-title);
    color: var(--color-yir-text-primary);
  }

  .yir-unfinished-next {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-text);
    color: var(--color-yir-text-accent);
  }

  .yir-unfinished-bar {
    display: block;
    height: var(--ni-4);
    border-radius: var(--border-radius-pill);
    background:
      linear-gradient(
        90deg,
        var(--color-yir-accent) var(--progress),
        transparent var(--progress)
      ),
      repeating-linear-gradient(
        90deg,
        var(--color-yir-separator) 0 var(--ni-4),
        transparent var(--ni-4) var(--ni-8)
      );

    :global([dir="rtl"]) & {
      transform: scaleX(-1);
    }
  }

  .yir-unfinished-since {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  .yir-unfinished-link {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px) {
    .yir-unfinished {
      gap: clamp(var(--ni-12), 2.4svh, var(--ni-24));
    }

    .yir-unfinished-list {
      gap: clamp(var(--ni-12), 2.4svh, var(--ni-24));
    }

    .yir-unfinished-list :global(img) {
      width: min(var(--ni-96), calc(14svh * 2 / 3));
    }
  }
</style>
