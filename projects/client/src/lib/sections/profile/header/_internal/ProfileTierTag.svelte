<script lang="ts">
  const { label, size = "normal" }: { label: string; size?: "normal" | "small" } =
    $props();
</script>

<span class="trakt-profile-tier-tag" data-size={size}>
  <span class="tier-tag-stroke" aria-hidden="true"></span>
  <span class="tier-tag-label">{label}</span>
</span>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-tier-tag {
    --tag-width: var(--ni-104);
    --tag-height: calc(var(--ni-24) + var(--ni-2));
    --tag-font-size: var(--ni-11);

    position: relative;
    flex: none;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    // Fixed width so switching tiers never moves the kicker beside it.
    inline-size: var(--tag-width);
    block-size: var(--tag-height);
    padding-inline: var(--ni-8);
    box-sizing: border-box;

    border-radius: var(--border-radius-xl);
    background: color-mix(in srgb, var(--tier-kicker) 8%, transparent);

    &[data-size="small"] {
      --tag-width: var(--ni-96);
      --tag-height: var(--ni-24);
      --tag-font-size: var(--font-size-tag);
    }
  }

  .tier-tag-stroke {
    position: absolute;
    inset: 0;

    padding: var(--ni-1);
    border-radius: inherit;
    background: var(--tier-conic);

    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

  .tier-tag-label {
    @include caption;
    position: relative;

    line-height: 1;
    white-space: nowrap;
    color: var(--color-text-primary);
  }
</style>
