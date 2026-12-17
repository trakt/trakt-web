<script lang="ts">
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { untrack } from "svelte";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage";
  import type { deriveYirActivity } from "./deriveYirActivity";
  import { useYirActivityPreview } from "./useYirActivityPreview";
  import YirCountUp from "./YirCountUp.svelte";
  import YirScene from "./YirScene.svelte";

  type Activity = ReturnType<typeof deriveYirActivity>[number];

  const {
    id,
    index,
    activity,
    slug,
    year,
  }: {
    id: string;
    index: number;
    activity: ReadonlyArray<Activity>;
    slug: string;
    year: number;
  } = $props();

  const { preview } = untrack(() =>
    useYirActivityPreview({ slug, year }),
  );

  const UNITS = {
    ratings: [m.yir_unit_rating, m.yir_unit_ratings],
    comments: [m.yir_unit_review, m.yir_unit_reviews],
    lists: [m.yir_unit_list, m.yir_unit_lists],
  } as const;

  const unit = (entry: Activity) => {
    const [one, other] = UNITS[entry.kind];
    return toPluralMessage(entry.count, one, other);
  };
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_activity_kicker()}
  title={m.yir_2026_activity_title()}
>
  {#snippet children(isInView)}
    <dl class="yir-activity">
      {#each activity as entry, position (entry.kind)}
        <div data-reveal style:--d="calc(var(--yir-beat) * {position} * 0.8)">
          <dd>
            <span
              class="yir-activity-count"
              style:--yir-count-chars={formatNumber(entry.count).length}
            >
              <YirCountUp
                value={entry.count}
                active={isInView}
                format={(value) => formatNumber(value)}
              />
            </span>
          </dd>
          <dt>
            <span class="yir-activity-icon" aria-hidden="true">
              {#if entry.kind === "ratings"}
                <StarIcon fill="full" />
              {:else if entry.kind === "comments"}
                <CommentIcon style="filled" />
              {:else}
                <ListIcon />
              {/if}
            </span>
            {unit(entry)}
          </dt>
          {#if entry.kind === "ratings" && ($preview?.rated.length ?? 0) > 0}
            <span class="yir-activity-caption">
              {m.yir_2026_activity_recent()}
            </span>
            <ul class="yir-activity-posters">
              {#each $preview?.rated ?? [] as item (item.media.key)}
                <li>
                  <Link
                    href={UrlBuilder.media(item.media.type, item.media.slug)}
                    color="inherit"
                  >
                    <CrossOriginImage
                      src={item.media.poster.url.thumb}
                      alt={item.media.title}
                    />
                  </Link>
                </li>
              {/each}
            </ul>
          {:else if entry.kind === "comments" && $preview?.review}
            {@const review = $preview.review}
            <span class="yir-activity-caption">
              {m.yir_2026_activity_recent()}
            </span>
            <div class="yir-activity-review">
              <span class="yir-activity-review-poster">
                <CrossOriginImage src={review.media.poster.url.thumb} alt="" />
              </span>
              <div>
                <blockquote>
                  <Link href={UrlBuilder.comment(review.comment.id)} color="inherit">
                    <span data-hover-line>{review.comment.comment}</span>
                  </Link>
                </blockquote>
                <span class="yir-activity-review-title">
                  <Link
                    href={UrlBuilder.media(review.media.type, review.media.slug)}
                    color="inherit"
                  >
                    <span data-hover-line>{review.media.title}</span>
                  </Link>
                </span>
              </div>
            </div>
          {:else if entry.kind === "lists" && ($preview?.lists.length ?? 0) > 0}
            <span class="yir-activity-caption">
              {m.yir_2026_activity_recent()}
            </span>
            <ul class="yir-activity-lists">
              {#each $preview?.lists ?? [] as list (list.key)}
                <li>
                  <Link href={UrlBuilder.users(slug).lists(list.slug)} color="inherit">
                    <span data-hover-line>{list.name}</span>
                  </Link>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      {/each}
    </dl>
  {/snippet}
</YirScene>

<style lang="scss">
  .yir-activity {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(var(--ni-200), 1fr));
    gap: var(--ni-32);
    margin: 0;

    > div {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: var(--ni-6);
      padding-top: var(--ni-16);
      border-top: var(--ni-2) solid var(--color-yir-accent);
    }

    dd {
      container-type: inline-size;
      margin: 0;
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-48), 8cqi, var(--ni-120));
      line-height: 1;
      color: var(--color-yir-accent);
      font-variant-numeric: tabular-nums;
    }

    .yir-activity-count {
      display: block;
      font-size: min(
        1em,
        calc(100cqi / (var(--yir-count-chars) * var(--yir-digit-width)))
      );
    }

    dt {
      display: flex;
      align-items: center;
      gap: var(--ni-10);
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-text);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-yir-text-muted);
    }
  }

  .yir-activity-caption {
    margin-block-start: var(--ni-16);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-activity-posters {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-activity-lists {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-activity-posters {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, var(--ni-56)));
    gap: var(--ni-8);

    li {
      aspect-ratio: 2 / 3;
      border-radius: var(--border-radius-s);
      overflow: hidden;
      background: var(--color-yir-surface-chip);
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-activity-review {
    display: grid;
    grid-template-columns: var(--ni-56) minmax(0, 1fr);
    gap: var(--ni-16);
    align-items: start;
    margin: 0;

    > div {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
      min-width: 0;
    }

    blockquote {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 4;
      line-clamp: 4;
      overflow: hidden;
      margin: 0;
      font-size: var(--font-size-text);
      line-height: 1.45;
      color: var(--color-yir-text-primary);
    }

    .yir-activity-review-title {
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-yir-text-muted);
    }
  }

  .yir-activity-review-poster {
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-activity-lists {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
    font-size: var(--font-size-text);
    color: var(--color-yir-text-primary);

    li {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .yir-activity-icon {
    display: inline-flex;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }
</style>
