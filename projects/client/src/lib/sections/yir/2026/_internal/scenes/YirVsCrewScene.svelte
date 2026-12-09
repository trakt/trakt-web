<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirCrewComparison } from "../extended/YirCrewComparison";
  import YirCrewAvatar from "./YirCrewAvatar.svelte";
  import YirScene from "./YirScene.svelte";

  const MAX_TWIN_POSTERS = 4;

  const {
    id,
    index,
    crew,
  }: {
    id: string;
    index: number;
    crew: YirCrewComparison;
  } = $props();

  const title = $derived.by(() => {
    if (crew.outWatched === crew.total) return m.yir_2026_scene_vs_crew_title_all();
    if (crew.outWatched === 0) return m.yir_2026_scene_vs_crew_title_none();
    return m.yir_2026_scene_vs_crew_title_some({
      count: formatNumber(crew.outWatched),
      total: formatNumber(crew.total),
    });
  });

  const topHours = $derived(Math.max(1, ...crew.ranking.map(({ hours }) => hours)));

  const hoursLabel = (hours: number) => {
    const rounded = Math.round(hours);
    return `${formatNumber(rounded)} ${toPluralMessage(rounded, m.yir_unit_hour, m.yir_unit_hours)}`;
  };

  const twinCount = (count: number) =>
    count === 1
      ? m.yir_2026_scene_vs_crew_twin_titles_one({ count: formatNumber(count) })
      : m.yir_2026_scene_vs_crew_twin_titles_other({ count: formatNumber(count) });
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_scene_vs_crew_kicker()}
  {title}
  lead={m.yir_2026_scene_vs_crew_lead()}
>
  <div class="yir-crew">
    <div class="yir-crew-board" data-reveal style:--d="calc(var(--yir-beat) * 2)">
      <span class="yir-crew-label">{m.yir_2026_scene_vs_crew_board_label()}</span>
      <ol class="yir-crew-rows">
        {#each crew.ranking as person (person.name)}
          <li class="yir-crew-row" class:is-me={person.isMe}>
            <YirCrewAvatar name={person.name} avatar={person.avatar} />
            <div class="yir-crew-body">
              <div class="yir-crew-line">
                <span class="yir-crew-name">
                  {person.isMe ? m.yir_2026_scene_vs_crew_you() : person.name}
                </span>
                <span class="yir-crew-hours">{hoursLabel(person.hours)}</span>
              </div>
              <span class="yir-crew-bar" style:--share={person.hours / topHours}></span>
            </div>
          </li>
        {/each}
      </ol>
    </div>

    <div class="yir-crew-cards">
      {#if crew.twin}
        {@const twin = crew.twin}
        <article class="yir-crew-card" data-reveal style:--d="calc(var(--yir-beat) * 3)">
          <span class="yir-crew-label">{m.yir_2026_scene_vs_crew_twin_label()}</span>
          <div class="yir-crew-twin">
            <YirCrewAvatar name={twin.name} avatar={twin.avatar} />
            <div class="yir-crew-twin-copy">
              <span class="yir-crew-name">{twin.name}</span>
              <span class="yir-crew-meta">{twinCount(twin.titles.length)}</span>
            </div>
          </div>
          <ul class="yir-crew-posters">
            {#each twin.titles.slice(0, MAX_TWIN_POSTERS) as entry (entry.key)}
              <li>
                <Link href={UrlBuilder.media(entry.type, entry.slug)} color="inherit">
                  <span class="yir-crew-poster">
                    <CrossOriginImage src={entry.poster.url.medium} alt={entry.title} />
                  </span>
                </Link>
              </li>
            {/each}
          </ul>
        </article>
      {/if}

      {#if crew.picks.length > 0}
        <article class="yir-crew-card" data-reveal style:--d="calc(var(--yir-beat) * 4)">
          <span class="yir-crew-label">{m.yir_2026_scene_vs_crew_picks_label()}</span>
          <ul class="yir-crew-picks">
            {#each crew.picks as pick (pick.name)}
              <li>
                <span class="yir-crew-pick">
                  {m.yir_2026_scene_vs_crew_pick_line({
                    name: pick.name,
                    title: pick.title,
                  })}
                </span>
                <span class="yir-crew-meta">
                  {pick.rank === null
                    ? m.yir_2026_scene_vs_crew_pick_none()
                    : m.yir_2026_scene_vs_crew_pick_rank({
                        rank: formatNumber(pick.rank),
                      })}
                </span>
              </li>
            {/each}
          </ul>
        </article>
      {/if}
    </div>
  </div>
</YirScene>

<style lang="scss">
  .yir-crew {
    display: flex;
    flex-direction: column;
    gap: var(--ni-48);
    min-width: 0;

    @container (min-width: 900px) {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      align-items: start;
      gap: var(--ni-64);
    }
  }

  .yir-crew-board,
  .yir-crew-cards {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
  }

  .yir-crew-cards {
    gap: var(--ni-24);
  }

  .yir-crew-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-crew-rows,
  .yir-crew-picks,
  .yir-crew-posters {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-crew-rows {
    display: flex;
    flex-direction: column;
  }

  .yir-crew-row {
    display: flex;
    align-items: center;
    gap: var(--ni-16);
    padding-block: var(--ni-16);
    border-bottom: var(--ni-1) solid var(--color-yir-separator);
  }

  .yir-crew-body {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: var(--ni-8);
    min-width: 0;
  }

  .yir-crew-line {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--ni-16);
  }

  .yir-crew-name {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-20), 2.6vw, var(--ni-32));
    line-height: 1.1;
  }

  .yir-crew-hours {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    font-variant-numeric: tabular-nums;
    color: var(--color-yir-text-muted);
  }

  .is-me .yir-crew-hours {
    color: var(--color-yir-accent);
  }

  .yir-crew-bar {
    display: block;
    width: calc(var(--share) * 100%);
    height: var(--ni-8);
    border-radius: var(--border-radius-pill);
    background: var(--color-yir-separator);
    transform-origin: left center;
    transition: transform calc(var(--yir-beat) * 8) var(--yir-ease)
      calc(var(--yir-beat) * 6);

    :global([dir="rtl"]) & {
      transform-origin: right center;
    }
  }

  .is-me .yir-crew-bar {
    background: var(--color-yir-accent);
  }

  :global(.trakt-yir-scene:not(.is-in)) .yir-crew-bar {
    transform: scaleX(0);
  }

  .yir-crew-card {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    padding: var(--ni-24);
    border: var(--ni-1) solid var(--color-yir-separator);
    border-radius: var(--border-radius-m);
  }

  .yir-crew-twin {
    display: flex;
    align-items: center;
    gap: var(--ni-16);
  }

  .yir-crew-twin-copy {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-width: 0;
  }

  .yir-crew-meta {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-crew-posters {
    display: flex;
    gap: var(--ni-12);

    li {
      width: var(--ni-56);
    }
  }

  .yir-crew-poster {
    display: block;
    position: relative;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-xs);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-crew-picks {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);

    li {
      display: flex;
      flex-direction: column;
      gap: var(--ni-2);
    }
  }

  .yir-crew-pick {
    font-weight: 600;
    font-size: var(--font-size-text);
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-crew-bar,
    :global(.trakt-yir-scene:not(.is-in)) .yir-crew-bar {
      transform: none;
      transition: none;
    }
  }
</style>
