<script lang="ts">
  /*
    The one uppercase label style in the revamped header. Section headers, field
    labels and score-source labels all render through here, so there is exactly
    one place that owns the tracking, weight and colour - the original header
    drifted because every block styled its own label.

    `--summary-header-label-tracking` lets a caller widen the tracking (the
    masthead kicker sits looser than a field label) without forking the style.
  */
  const { text }: { text: string } = $props();
</script>

<span class="trakt-summary-header-label">{text}</span>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-header-label {
    @include caption;
    letter-spacing: var(--summary-header-label-tracking, var(--tracking-caption));

    color: var(--summary-header-label-color, var(--color-text-quiet));

    white-space: nowrap;
  }
</style>
