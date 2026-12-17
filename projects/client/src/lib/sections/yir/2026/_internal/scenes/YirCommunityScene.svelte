<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import MovieIcon from "$lib/components/icons/MovieIcon.svelte";
  import ShowIcon from "$lib/components/icons/ShowIcon.svelte";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toHumanClockTime } from "$lib/utils/formatting/date/toHumanClockTime.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage.ts";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber.ts";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import { getYirVoice } from "../voice/getYirVoice.ts";
  import YirCountUp from "./YirCountUp.svelte";
  import YirRailDots from "./YirRailDots.svelte";
  import type { YirRailProgress } from "./YirRailProgress.ts";
  import YirScene from "./YirScene.svelte";
  import type { YirCommunitySceneProps } from "./YirCommunitySceneProps.ts";
  import { toYirCommunityRank } from "./toYirCommunityRank.ts";
  import { trackRailProgress } from "./trackRailProgress.ts";

  const { id, index, community, year }: YirCommunitySceneProps = $props();

  let progress = $state<Record<string, YirRailProgress | null>>({});

  const voice = getYirVoice();

  const compact = (value: number) => toHumanNumber(value, languageTag());

  const rankCopy = $derived.by(() => {
    const rank = toYirCommunityRank(community.beatsPercent);
    if (!rank) return null;

    const percent = toPercentage(rank.percent / 100, languageTag());
    if (rank.kind === "top") {
      return voice.isMe
        ? m.yir_2026_community_rank_top({ percent })
        : m.yir_2026_community_rank_top_visitor({ name: voice.name, percent });
    }

    return voice.isMe
      ? m.yir_2026_community_rank_more({ percent })
      : m.yir_2026_community_rank_more_visitor({ name: voice.name, percent });
  });

  const totals = $derived([
    {
      key: "hours",
      value: community.minutes / 60,
      unit: m.yir_unit_hours({ count: 0 }),
    },
    {
      key: "episodes",
      value: community.episodes,
      unit: m.yir_unit_episodes({ count: 0 }),
    },
    {
      key: "movies",
      value: community.movies,
      unit: m.yir_unit_movies({ count: 0 }),
    },
  ]);

  const tops = $derived(
    [
      {
        key: "shows",
        title: m.yir_2026_community_top_shows(),
        items: community.topShows,
      },
      {
        key: "movies",
        title: m.yir_2026_community_top_movies(),
        items: community.topMovies,
      },
    ].filter((top) => top.items.length > 0),
  );

  const primeTime = $derived(
    toHumanClockTime(
      new Date(2000, 0, 1, community.busiestHour),
      languageTag(),
    ),
  );

  const activity = $derived([
    {
      key: "ratings",
      value: community.ratings,
      unit: toPluralMessage(
        community.ratings,
        m.yir_unit_rating,
        m.yir_unit_ratings,
      ),
    },
    {
      key: "comments",
      value: community.comments,
      unit: toPluralMessage(
        community.comments,
        m.yir_unit_review,
        m.yir_unit_reviews,
      ),
    },
    {
      key: "lists",
      value: community.lists,
      unit: toPluralMessage(community.lists, m.yir_unit_list, m.yir_unit_lists),
    },
  ]);
</script>

{#snippet statIcon(key: string)}
  {#if key === "hours"}
    <ClockIcon />
  {:else if key === "episodes"}
    <ShowIcon />
  {:else if key === "movies"}
    <MovieIcon />
  {:else if key === "ratings"}
    <StarIcon fill="none" />
  {:else if key === "comments"}
    <CommentIcon style="open" />
  {:else}
    <ListIcon />
  {/if}
{/snippet}

{#snippet statRow({
  label,
  items,
  delay,
  isInView,
}: {
  label: string;
  items: ReadonlyArray<{ key: string; value: number; unit: string }>;
  delay: number;
  isInView: boolean;
})}
  <section class="yir-community-group">
    <h3
      class="yir-community-label"
      data-reveal
      style:--d="calc(var(--yir-beat) * {delay})"
    >
      {label}
    </h3>
    <dl class="yir-community-totals">
      {#each items as item, position (item.key)}
        <div
          data-reveal
          style:--d="calc(var(--yir-beat) * ({delay} + 0.2 + {position} * 0.8))"
        >
          <dd>
            <YirCountUp value={item.value} active={isInView} format={compact} />
          </dd>
          <dt>
            <span class="yir-community-icon" aria-hidden="true">
              {@render statIcon(item.key)}
            </span>
            {item.unit}
          </dt>
        </div>
      {/each}
    </dl>
  </section>
{/snippet}

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_community_kicker()}
  title={m.yir_2026_community_title()}
  lead={m.yir_2026_community_lead({ year: String(year) })}
>
  {#snippet children(isInView)}
    <div class="yir-community-board">
    {#if rankCopy}
      <p
        class="yir-community-rank-line"
        data-reveal
        style:--d="calc(var(--yir-beat) * 1.4)"
      >
        <MessageWithBold message={rankCopy} />
      </p>
    {/if}

    {@render statRow({
      label: m.yir_2026_community_together(),
      items: totals,
      delay: 1.8,
      isInView,
    })}
    {@render statRow({
      label: m.yir_2026_community_also_added(),
      items: activity,
      delay: 3,
      isInView,
    })}

    <div class="yir-community-tops">
      {#each tops as top (top.key)}
        <section
          class="yir-community-top"
          data-reveal
          style:--d="calc(var(--yir-beat) * 4)"
        >
          <h3 class="yir-community-label">{top.title}</h3>
          <div class="yir-community-rail-wrap">
            <ol
              id="{id}-{top.key}-rail"
              class="yir-community-rail"
              data-scroll-rail
              use:trackRailProgress={(value) => {
                progress[top.key] = value;
              }}
            >
              {#each top.items as item, position (item.entry.key)}
                <li>
                  <Link
                    href={UrlBuilder.media(item.entry.type, item.entry.slug)}
                    color="inherit"
                  >
                    <div class="yir-community-poster">
                      <CrossOriginImage
                        src={item.entry.poster.url.medium}
                        alt=""
                      />
                      <span class="yir-community-rank" aria-hidden="true">
                        {position + 1}
                      </span>
                    </div>
                    <span data-hover-line class="yir-community-title">
                      {item.entry.title}
                    </span>
                    <span class="yir-community-plays">
                      {m.yir_2024_stats_card_plays({
                        count: formatNumber(item.plays),
                      })}
                    </span>
                  </Link>
                </li>
              {/each}
            </ol>
            <YirRailDots progress={progress[top.key] ?? null} />
          </div>
        </section>
      {/each}
    </div>

    <div
      class="yir-community-prime"
      data-reveal
      style:--d="calc(var(--yir-beat) * 5)"
    >
      <span class="yir-community-label">
        {m.yir_2026_community_prime_time()}
      </span>
      <span class="yir-community-prime-time">{primeTime}</span>
      <span class="yir-community-prime-caption">
        {m.yir_2026_community_prime_time_caption()}
      </span>
    </div>
    </div>
  {/snippet}
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-community-board {
    display: contents;
  }

  @include for-mouse {
    @include for-desktop {
      .yir-community-board {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        grid-template-areas:
          "rank together"
          "prime added"
          "tops tops";
        align-items: end;
        column-gap: var(--ni-64);
        row-gap: var(--ni-32);

        > .yir-community-group:nth-of-type(1) {
          grid-area: together;
        }

        > .yir-community-group:nth-of-type(2) {
          grid-area: added;
        }
      }

      .yir-community-board .yir-community-rank-line {
        grid-area: rank;

        :global(b) {
          margin-block-end: var(--ni-8);
          font-size: min(clamp(var(--ni-56), 10cqi, var(--ni-120)), 13vh);
        }
      }

      .yir-community-board .yir-community-prime {
        grid-area: prime;
      }

      .yir-community-board .yir-community-tops {
        grid-area: tops;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--ni-48);
      }

      .yir-community-board .yir-community-rail {
        grid-auto-flow: column;
        grid-template-columns: none;
        grid-auto-columns: minmax(0, 1fr);
        gap: var(--ni-16);
        overflow: visible;
      }
    }
  }

  .yir-community-rank-line {
    margin: 0;
    max-width: 28ch;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
    text-wrap: balance;

    :global(b) {
      display: block;
      margin-block: var(--ni-4) var(--ni-16);
      font-family: var(--yir-font-display);
      font-size: min(clamp(var(--ni-64), 10cqi, var(--ni-120)), 18cqi);
      font-weight: inherit;
      line-height: 1;
      color: var(--color-yir-accent);
      font-variant-numeric: lining-nums tabular-nums;
      white-space: nowrap;
    }

    :global(b)::first-letter {
      text-transform: uppercase;
    }
  }

  .yir-community-totals {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ni-32);
    margin: 0;

    @include for-mobile {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--ni-12);
    }

    div {
      display: flex;
      flex-direction: column;
      gap: var(--ni-6);
      padding-top: var(--ni-16);
      border-top: var(--ni-2) solid var(--color-yir-accent);

      @include for-mobile {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: var(--ni-12);
        padding-top: var(--ni-10);
      }
    }

    dd {
      margin: 0;
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-28), 4.5cqi, var(--ni-56));
      line-height: 1;
      color: var(--color-yir-text-primary);
      font-variant-numeric: tabular-nums;
    }

    dt {
      display: flex;
      align-items: center;
      gap: var(--ni-8);
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-text);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-yir-text-muted);

      @include for-mobile {
        font-size: var(--font-size-tag);
        letter-spacing: 0.1em;
      }
    }
  }

  .yir-community-group {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
  }

  .yir-community-icon {
    display: inline-flex;

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    @include for-mobile {
      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }
  }

  .yir-community-tops {
    display: grid;
    gap: var(--ni-40);
  }

  .yir-community-top {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
  }

  .yir-community-rail-wrap {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
  }

  .yir-community-rail {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: clamp(var(--ni-128), 38%, var(--ni-200));
    gap: var(--ni-24);
    margin: 0;
    padding: var(--ni-8) 0;
    list-style: none;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    @include for-tablet-sm-and-below {
      margin-inline: calc(-1 * var(--yir-scene-gutter));
      padding-inline: var(--yir-scene-gutter);
      scroll-padding-inline: var(--yir-scene-gutter);
    }

    li {
      scroll-snap-align: start;
      min-width: 0;
    }

    :global(a) {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
    }

    @include for-desktop {
      grid-auto-flow: row;
      grid-template-columns: repeat(auto-fill, minmax(var(--ni-160), 1fr));
      overflow: visible;
    }
  }

  .yir-community-title {
    margin-top: var(--ni-12);
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .yir-community-plays {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  .yir-community-poster {
    container-type: inline-size;
    position: relative;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    background: var(--color-yir-surface-chip);

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: inherit;
      transition: transform var(--transition-increment) ease-out;
    }

    @include for-mouse {
      &:hover :global(img) {
        transform: translateY(calc(-1 * var(--ni-4)));
      }
    }
  }

  .yir-community-poster .yir-community-rank {
    position: absolute;
    inset-inline-start: calc(-1 * var(--ni-8));
    bottom: calc(-1 * var(--ni-8));
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-56), 28cqi, var(--ni-80));
    line-height: 0.8;
    color: var(--color-yir-rank-fill);
    -webkit-text-stroke: var(--ni-8) var(--color-yir-rank-stroke);
    paint-order: stroke fill;
    font-variant-numeric: tabular-nums;
  }

  .yir-community-label {
    margin: 0;
    font-weight: normal;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-text);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-community-prime {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
  }

  .yir-community-prime-time {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-32), 4.5cqi, var(--ni-56));
    line-height: 1;
    color: var(--color-yir-accent);
    font-variant-numeric: tabular-nums;
  }

  .yir-community-prime-caption {
    font-size: var(--font-size-text);
    color: var(--color-yir-text-secondary);
  }
</style>
