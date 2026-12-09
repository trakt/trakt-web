<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { toYirSpan } from "../extended/toYirSpan";
  import type { YirFastestFinishRun } from "../extended/YirFastestFinishRun";

  const {
    runs,
    solo = false,
  }: {
    runs: ReadonlyArray<YirFastestFinishRun>;
    solo?: boolean;
  } = $props();

  const [lead, ...runnersUp] = $derived(runs);

  const spanText = (spanMs: number) => {
    const { value, unit } = toYirSpan(spanMs);
    const noun =
      unit === "days"
        ? toPluralMessage(value, m.yir_2026_report_fastest_day, m.yir_2026_report_fastest_days)
        : toPluralMessage(value, m.yir_unit_hour, m.yir_unit_hours);
    return `${formatNumber(value)} ${noun}`;
  };

  const episodesText = (count: number) =>
    `${formatNumber(count)} ${toPluralMessage(count, m.yir_unit_episode, m.yir_unit_episodes)}`;
</script>

{#if lead}
  <section class="yir-fastest" data-solo={solo}>
    <header class="yir-fastest-head">
      <span class="yir-fastest-kicker" data-reveal>{m.yir_2026_report_fastest_kicker()}</span>
      <h3 class="yir-fastest-span" data-reveal style:--d="calc(var(--yir-beat) * 1)">
        {spanText(lead.spanMs)}
      </h3>
      <p class="yir-fastest-line" data-reveal style:--d="calc(var(--yir-beat) * 2)">
        {m.yir_2026_report_fastest_line({
          show: lead.title,
          season: formatNumber(lead.season),
          episodes: episodesText(lead.episodes),
        })}
      </p>
    </header>

    <div class="yir-fastest-body">
      <Link href={UrlBuilder.show(lead.slug)} color="inherit">
        <figure class="yir-fastest-lead" data-reveal style:--d="calc(var(--yir-beat) * 3)">
          <CrossOriginImage src={lead.poster} alt={lead.title} />
          <figcaption data-hover-line>{lead.title}</figcaption>
        </figure>
      </Link>

      {#if runnersUp.length > 0}
        <ol class="yir-fastest-runners">
          {#each runnersUp as run, position (run.key)}
            <li data-reveal style:--d="calc(var(--yir-beat) * {position + 4})">
              <Link href={UrlBuilder.show(run.slug)} color="inherit">
                <CrossOriginImage src={run.poster} alt={run.title} />
                <span class="yir-fastest-runner-text">
                  <span data-hover-line class="yir-fastest-runner-title">{run.title}</span>
                  <span class="yir-fastest-runner-meta">
                    {m.yir_2026_report_fastest_runner({
                      season: formatNumber(run.season),
                      duration: spanText(run.spanMs),
                    })}
                  </span>
                </span>
              </Link>
            </li>
          {/each}
        </ol>
      {/if}
    </div>
  </section>
{/if}

<style lang="scss">
  .yir-fastest {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
    min-width: 0;
  }

  .yir-fastest-head {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
  }

  .yir-fastest-kicker {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-fastest-span {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-48), min(9cqi, 11svh), var(--ni-96));
    line-height: 0.95;
    overflow-wrap: break-word;
  }

  .yir-fastest-line {
    margin: 0;
    max-width: 40ch;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
  }

  .yir-fastest-body {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);

    @container (min-width: 768px) {
      flex-direction: row;
      align-items: flex-start;
      gap: var(--ni-24);
    }
  }

  .yir-fastest-body > :global(.trakt-link) {
    flex: none;
    width: min(100%, var(--ni-200));
  }

  .yir-fastest[data-solo="true"] .yir-fastest-body > :global(.trakt-link) {
    @container (min-width: 768px) {
      width: var(--ni-240);
    }
  }

  .yir-fastest-lead {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
    margin: 0;
    width: 100%;

    :global(img) {
      display: block;
      width: 100%;
      aspect-ratio: 2 / 3;
      object-fit: cover;
      border-radius: var(--border-radius-s);
      box-shadow: 0 var(--ni-16) var(--ni-32)
        color-mix(in srgb, var(--color-shadow) 35%, transparent);
    }

    figcaption {
      font-family: var(--yir-font-display);
      font-size: var(--font-size-title);
      color: var(--color-yir-text-accent);
      width: fit-content;
    }
  }

  .yir-fastest-runners {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;

    li :global(.trakt-link) {
      display: flex;
      align-items: center;
      gap: var(--ni-16);
    }

    :global(img) {
      flex: none;
      width: var(--ni-72);
      aspect-ratio: 2 / 3;
      object-fit: cover;
      border-radius: var(--border-radius-s);
    }
  }

  .yir-fastest-runner-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-width: 0;
  }

  .yir-fastest-runner-title {
    width: fit-content;
    font-family: var(--yir-font-display);
    font-size: var(--font-size-title);
    color: var(--color-yir-text-primary);
  }

  .yir-fastest-runner-meta {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px) {
    .yir-fastest,
    .yir-fastest-body {
      gap: clamp(var(--ni-12), 2.4svh, var(--ni-24));
    }

    .yir-fastest-body > :global(.trakt-link),
    .yir-fastest[data-solo="true"] .yir-fastest-body > :global(.trakt-link) {
      width: min(100%, var(--ni-200), calc(30svh * 2 / 3));
    }

    .yir-fastest-runners {
      gap: clamp(var(--ni-8), 1.6svh, var(--ni-16));
    }
  }
</style>
