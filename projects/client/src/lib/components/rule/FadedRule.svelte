<script lang="ts">
  /*
    A hairline that fades out at both ends - the break between the profile
    header's stat columns, and between reviews in their drawer. It only
    divides, so it stays out of the accessibility tree.

    `--color-override-faded-rule` recolours it (the profile header passes its
    tier's rule colour); otherwise it is the foreground at 8%. `length="half"`
    runs it half the way, centred.
  */
  const {
    orientation = "horizontal",
    length = "full",
  }: {
    orientation?: "horizontal" | "vertical";
    length?: "full" | "half";
  } = $props();
</script>

<span
  class="trakt-faded-rule"
  data-orientation={orientation}
  data-length={length}
  aria-hidden="true"
></span>

<style>
  .trakt-faded-rule {
    --faded-rule-color: var(
      --color-override-faded-rule,
      color-mix(in srgb, var(--color-foreground) 8%, transparent)
    );

    display: block;
    flex: none;

    &[data-orientation="vertical"] {
      align-self: stretch;

      inline-size: var(--ni-1);
      margin-block: var(--ni-2);

      background: linear-gradient(
        to bottom,
        transparent,
        var(--faded-rule-color) 30%,
        var(--faded-rule-color) 70%,
        transparent
      );
    }

    /* Symmetric, so it reads the same in either direction. */
    &[data-orientation="horizontal"] {
      inline-size: 100%;
      block-size: var(--ni-1);

      background: linear-gradient(
        to right,
        transparent,
        var(--faded-rule-color) 30%,
        var(--faded-rule-color) 70%,
        transparent
      );
    }

    &[data-orientation="horizontal"][data-length="half"] {
      inline-size: 50%;
      margin-inline: auto;
      align-self: center;
    }

    &[data-orientation="vertical"][data-length="half"] {
      block-size: 50%;
      margin-block: auto;
      align-self: center;
    }
  }
</style>
