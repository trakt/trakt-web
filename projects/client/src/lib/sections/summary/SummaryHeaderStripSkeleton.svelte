<script lang="ts">
  import SkeletonShimmer from "$lib/components/skeleton/SkeletonShimmer.svelte";

  type BulletShape = {
    /* Line widths as a share of the column, first line to last. */
    lines: ReadonlyArray<number>;
    /* Gains a line once the column narrows to 220px (medium) or 180px. */
    wrapsAt?: "medium" | "narrow";
  };

  type ColumnShape = {
    key: string;
    subline: "pill" | "text";
    isStretch?: boolean;
  } & (
    | { body: "bullets"; bullets: ReadonlyArray<BulletShape> }
    | { body: "rows"; rows: number }
    | { body: "up-next" }
    | { body: "people" }
  );

  /*
    What a signed-in viewer gets on a show they have started, in the
    masthead's order. Bullet widths are the typical line lengths of each
    column's copy.
  */
  const COLUMNS: ReadonlyArray<ColumnShape> = [
    {
      key: "insights",
      subline: "text",
      body: "rows",
      rows: 3,
    },
    {
      key: "trivia",
      subline: "text",
      isStretch: true,
      body: "bullets",
      bullets: [{ lines: [82, 94] }, { lines: [92, 36] }],
    },
    { key: "progress", subline: "pill", body: "up-next" },
    { key: "social", subline: "text", body: "people" },
  ];

  const PEOPLE = ["first", "second"];
</script>

{#snippet bar(width: string)}
  <span class="skeleton-bar" style:--bar-width={width}>
    <SkeletonShimmer />
  </span>
{/snippet}

<div class="skeleton-strip">
  {#each COLUMNS as column (column.key)}
    <div
      class="skeleton-column"
      class:is-stretch={column.isStretch}
      class:is-social={column.key === "social"}
    >
      <div class="skeleton-column-head">
        <div class="skeleton-label">{@render bar("var(--ni-64)")}</div>

        <div class="skeleton-subline">
          {#if column.subline === "pill"}
            <span class="skeleton-state-pill">
              <SkeletonShimmer radius="var(--border-radius-pill)" />
            </span>
          {:else}
            {@render bar("var(--ni-88)")}
          {/if}
        </div>
      </div>

      {#if column.body === "bullets"}
        <div class="skeleton-bullets">
          {#each column.bullets as bullet, index (index)}
            <div class="skeleton-bullet">
              <span class="skeleton-bullet-dot">
                <SkeletonShimmer radius="var(--border-radius-pill)" />
              </span>
              <div class="skeleton-bullet-text">
                {#each bullet.lines as width, line (line)}
                  <div class="skeleton-body-line">
                    {@render bar(`${width}%`)}
                  </div>
                {/each}
                {#if bullet.wrapsAt}
                  <div
                    class="skeleton-body-line is-wrap"
                    data-wraps-at={bullet.wrapsAt}
                  >
                    {@render bar("40%")}
                  </div>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {:else if column.body === "rows"}
        <div class="skeleton-people">
          {#each { length: column.rows } as _, index (index)}
            <div class="skeleton-person">
              <span class="skeleton-well">
                <SkeletonShimmer radius="var(--ni-12)" />
              </span>
              <div class="skeleton-person-text">
                <div class="skeleton-body-line">
                  {@render bar("var(--ni-88)")}
                </div>
                <div class="skeleton-small-line">
                  {@render bar("var(--ni-124)")}
                </div>
              </div>
            </div>
          {/each}
        </div>
      {:else if column.body === "up-next"}
        <div class="skeleton-up-next">
          <div class="skeleton-caps-line">{@render bar("var(--ni-104)")}</div>
          <div class="skeleton-episode-line">
            {@render bar("var(--ni-88)")}
          </div>
          <div class="skeleton-caps-line is-spaced">
            {@render bar("var(--ni-124)")}
          </div>
          <div class="skeleton-body-line">{@render bar("var(--ni-88)")}</div>
          <div class="skeleton-small-line">{@render bar("92%")}</div>
        </div>
      {:else}
        <div class="skeleton-people">
          {#each PEOPLE as person (person)}
            <div class="skeleton-person">
              <span class="skeleton-avatar">
                <SkeletonShimmer radius="var(--border-radius-pill)" />
              </span>
              <div class="skeleton-person-text">
                <div class="skeleton-body-line">
                  {@render bar("var(--ni-88)")}
                </div>
                <div class="skeleton-small-line">
                  {@render bar("var(--ni-64)")}
                </div>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .skeleton-bar {
    position: relative;
    display: block;
    width: min(100%, var(--bar-width));
    height: max(1cap, var(--ni-8));
  }

  /* Every text row is its line's own box, the bar centred on the ink. */
  .skeleton-label,
  .skeleton-subline,
  .skeleton-body-line,
  .skeleton-small-line,
  .skeleton-caps-line,
  .skeleton-episode-line {
    display: flex;
    align-items: center;
    width: 100%;
  }

  /*
    The masthead's strip: a centred row of weighted columns on desktop, the
    carousel's first page below it - three columns, then two - with room for
    its arrows either side.
  */
  .skeleton-strip {
    --strip-columns: 4;
    --skeleton-column-width: calc(var(--ni-260) + var(--ni-2));

    display: flex;
    justify-content: center;
    gap: var(--ni-40);

    /* Breaks out of the content's side padding, like the masthead's strip. */
    align-self: stretch;
    margin-inline: calc(-1 * var(--skeleton-side-padding));
    box-sizing: border-box;
    padding-top: var(--ni-20);

    @include for-tablet-lg-and-below {
      --strip-columns: 3;
      margin-inline: 0;
      gap: var(--ni-32);
      padding-inline: var(--ni-22);
    }

    @include for-tablet-sm-and-below {
      --strip-columns: 2;
    }
  }

  .skeleton-column {
    container-type: inline-size;

    display: flex;
    flex-direction: column;
    gap: var(--ni-16);

    /* Desktop: the masthead's fixed 262px columns. */
    flex: 0 1 var(--skeleton-column-width);
    min-width: 0;
    max-width: var(--skeleton-column-width);

    /* Social hugs its rows on the masthead; this is their typical width. */
    &.is-social {
      flex-basis: var(--ni-180);
    }

    @include for-tablet-lg-and-below {
      flex: 1 1 0;
      max-width: calc(
        (100% - (var(--strip-columns) - 1) * var(--ni-32)) /
          var(--strip-columns)
      );

      &:nth-child(n + 4) {
        display: none;
      }

      &.is-stretch {
        flex-grow: 1.4;
        max-width: calc(
          (100% - (var(--strip-columns) - 2) * var(--ni-32)) /
            (var(--strip-columns) - 1)
        );
      }
    }

    @include for-tablet-sm-and-below {
      &:nth-child(n + 3) {
        display: none;
      }
    }
  }

  .skeleton-column-head {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
  }

  .skeleton-label {
    height: var(--ni-24);
    font-size: var(--font-size-text-small);
  }

  .skeleton-subline {
    height: var(--ni-22);
    font-size: var(--font-size-text-small);
  }

  .skeleton-state-pill {
    position: relative;
    width: var(--ni-74);
    height: var(--ni-22);
  }

  .skeleton-body-line {
    height: var(--ni-20);
    font-size: var(--font-size-text);
  }

  .skeleton-small-line {
    height: var(--ni-16);
    font-size: var(--font-size-text-small);
  }

  .skeleton-body-line + .skeleton-small-line {
    margin-top: var(--ni-4);
  }

  .skeleton-caps-line {
    height: var(--ni-14);
    font-size: var(--font-size-tag);

    &.is-spaced {
      margin-top: var(--ni-18);
    }
  }

  .skeleton-episode-line {
    height: var(--ni-22);
    font-size: var(--ni-16);
  }

  .skeleton-bullets,
  .skeleton-people {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
  }

  .skeleton-well {
    position: relative;
    flex: none;
    width: var(--ni-44);
    height: var(--ni-44);
  }

  .skeleton-bullet {
    display: flex;
    gap: var(--ni-10);
  }

  .skeleton-bullet-dot {
    position: relative;
    flex: none;
    width: var(--ni-6);
    height: var(--ni-6);
    margin-block: calc((var(--ni-20) - var(--ni-6)) / 2);
  }

  .skeleton-bullet-text,
  .skeleton-person-text {
    flex: 1;
    min-width: 0;
  }

  /* The line a bullet loses to a narrow column, as the real copy does. */
  .skeleton-body-line.is-wrap {
    display: none;

    &[data-wraps-at="medium"] {
      @container (max-width: 220px) {
        display: flex;
      }
    }

    &[data-wraps-at="narrow"] {
      @container (max-width: 180px) {
        display: flex;
      }
    }
  }

  .skeleton-person {
    display: flex;
    align-items: center;
    gap: var(--ni-12);
    height: var(--ni-44);
  }

  .skeleton-avatar {
    position: relative;
    flex: none;
    width: var(--ni-44);
    height: var(--ni-44);
  }
</style>
