<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import type { UserHistory } from "$lib/features/auth/stores/useCurrentUserHistory";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { isSeenInYear } from "../editorial/isSeenInYear";
  import { tallyYirSeen } from "../editorial/tallyYirSeen";
  import type { YirEditorial } from "../editorial/YirEditorial";
  import type { YirEditorialCredit } from "../editorial/YirEditorialCredit";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    editorial,
    history,
  }: {
    id: string;
    index: number;
    editorial: YirEditorial;
    history: UserHistory | null;
  } = $props();

  const groups = $derived([
    {
      type: "movies",
      label: m.yir_2026_report_busiest_movies(),
      people: editorial.busiest.movies,
    },
    {
      type: "shows",
      label: m.yir_2026_report_busiest_shows(),
      people: editorial.busiest.shows,
    },
  ] as const);

  const countLabel = (count: number, type: "shows" | "movies") =>
    `${formatNumber(count)} ${
      type === "shows"
        ? toPluralMessage(count, m.yir_unit_show, m.yir_unit_shows)
        : toPluralMessage(count, m.yir_unit_movie, m.yir_unit_movies)
    }`;

  const isSeen = (credit: YirEditorialCredit) =>
    history ? isSeenInYear({ history, credit, year: editorial.year }) : false;

  const seenResult = (credits: ReadonlyArray<YirEditorialCredit>) => {
    if (!history) return null;
    const { seen, total } = tallyYirSeen({
      history,
      credits,
      year: editorial.year,
    });

    return {
      isSeen: seen > 0,
      seenTitles: credits.filter(isSeen).map(({ title }) => title),
      label: seen === 0
        ? m.yir_2026_report_seen_none()
        : m.yir_2026_report_seen_count({
          count: formatNumber(seen),
          total: formatNumber(total),
        }),
    };
  };

  const creditHref = (credit: YirEditorialCredit) =>
    credit.type === "movie"
      ? UrlBuilder.movie(credit.slug)
      : UrlBuilder.show(credit.slug);
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_report_busiest_kicker()}
  title={m.yir_2026_report_busiest_title()}
>
  <div class="yir-busiest">
    {#each groups as group, groupPosition (group.type)}
      <div
        class="yir-busiest-group"
        data-reveal
        style:--d="calc(var(--yir-beat) * {groupPosition} * 2)"
      >
        <span class="yir-busiest-label">{group.label}</span>

        <ol class="yir-busiest-people">
          {#each group.people as person (person.id)}
            {@const result = seenResult(person.credits)}
            <li class="yir-busiest-person">
              <Link href={UrlBuilder.people(person.slug)} color="inherit">
                <span class="yir-busiest-headshot">
                  <CrossOriginImage src={person.headshot} alt={person.name} />
                </span>
              </Link>

              <div class="yir-busiest-body">
                <Link href={UrlBuilder.people(person.slug)} color="inherit">
                  <span data-hover-line class="yir-busiest-name">{person.name}</span>
                </Link>
                <span class="yir-busiest-count">
                  {countLabel(person.credits.length, group.type)}
                </span>

                {#if result}
                  {#if result.isSeen}
                    <Tooltip content={seenTooltip} side="top">
                      <span class="yir-busiest-pill is-seen">
                        {result.label}
                      </span>
                    </Tooltip>
                    {#snippet seenTooltip()}
                      <ul class="yir-busiest-tooltip">
                        {#each result.seenTitles as seenTitle (seenTitle)}
                          <li>{seenTitle}</li>
                        {/each}
                      </ul>
                    {/snippet}
                  {:else}
                    <span class="yir-busiest-pill">{result.label}</span>
                  {/if}
                {/if}

                <ul class="yir-busiest-credits">
                  {#each person.credits as credit (`${credit.type}-${credit.id}`)}
                    <li class:is-seen={isSeen(credit)}>
                      <Link href={creditHref(credit)} color="inherit">
                        <span data-hover-line>{credit.title}</span>
                      </Link>
                    </li>
                  {/each}
                </ul>
              </div>
            </li>
          {/each}
        </ol>
      </div>
    {/each}
  </div>
</YirScene>

<style lang="scss">
  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-busiest {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ni-48);

    @container (min-width: 720px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ni-48) var(--ni-32);
    }
  }

  .yir-busiest-group {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
  }

  .yir-busiest-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-busiest-people {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-busiest-person {
    display: grid;
    grid-template-columns: var(--ni-72) minmax(0, 1fr);
    align-items: start;
    gap: var(--ni-16);
    padding-block: var(--ni-20);
    border-bottom: var(--ni-1) solid var(--color-yir-separator);
  }

  .yir-busiest-headshot {
    display: block;
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-busiest-body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-4);
    min-width: 0;
  }

  .yir-busiest-name {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-20), 2.6vw, var(--ni-32));
    line-height: 1.1;
  }

  .yir-busiest-count {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-busiest-pill {
    margin-block: var(--ni-6);
    padding: var(--ni-4) var(--ni-10);
    border: var(--ni-1) solid var(--color-yir-separator);
    border-radius: var(--border-radius-xl);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);

    &.is-seen {
      border-color: transparent;
      background: var(--color-yir-accent);
      color: var(--color-yir-background);
    }
  }

  .yir-busiest-tooltip {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-busiest-credits {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ni-4) var(--ni-12);
    margin: var(--ni-4) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--font-size-text-small);
    color: var(--color-yir-text-secondary);

    li.is-seen {
      color: var(--color-yir-text-primary);
    }
  }

  // Page mode: tighter rows on short screens so every person fits one page.
  @media #{$page-mode} {
    .yir-busiest {
      gap: clamp(var(--ni-24), 4svh, var(--ni-48)) var(--ni-32);
    }

    .yir-busiest-person {
      grid-template-columns: clamp(var(--ni-56), 9svh, var(--ni-72)) minmax(0, 1fr);
      padding-block: clamp(var(--ni-8), 1.2svh, var(--ni-20));
    }
  }
</style>
