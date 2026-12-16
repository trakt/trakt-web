<script lang="ts">
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage";
  import type { deriveYirActivity } from "./deriveYirActivity";
  import YirCountUp from "./YirCountUp.svelte";
  import YirScene from "./YirScene.svelte";

  type Activity = ReturnType<typeof deriveYirActivity>[number];

  const {
    id,
    index,
    activity,
  }: {
    id: string;
    index: number;
    activity: ReadonlyArray<Activity>;
  } = $props();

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

    div {
      display: flex;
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

  .yir-activity-icon {
    display: inline-flex;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }
</style>
