<script lang="ts">
  const { title, children }: Partial<ChildrenProps> & { title: string } =
    $props();
</script>

<div class="trakt-settings-row" class:has-children={Boolean(children)}>
  <span class="trakt-settings-row-title secondary capitalize">{title}</span>
  <div class="trakt-settings-row-content">
    {@render children?.()}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-settings-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    @include for-tablet-sm-and-below {
      padding-inline: var(--gap-m);
    }

    .trakt-settings-row-content {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--gap-xs);

      min-width: 0;
      flex: 1;
    }

    .trakt-settings-row-title {
      text-transform: capitalize;
    }

    &.has-children {
      .trakt-settings-row-title {
        --title-width: var(--ni-104);

        width: var(--title-width);
      }

      .trakt-settings-row-content {
        justify-content: space-between;
      }
    }
  }
</style>
