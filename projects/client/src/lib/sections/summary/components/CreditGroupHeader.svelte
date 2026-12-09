<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { CreditGroupHeaderProps } from "./CreditGroupHeaderProps.ts";

  const {
    id,
    label,
    count,
  }: CreditGroupHeaderProps = $props();

  const peopleCount = $derived(
    count === 1
      ? m.text_person_count({ count })
      : m.text_people_count({ count }),
  );
</script>

<div {id} class="trakt-credit-group-header" role="heading" aria-level="2">
  <div class="trakt-list-header-content">
    <div class="trakt-list-title">
      <div class="trakt-list-title-wrapper">
        <span class="label secondary ellipsis">
          {label}
        </span>
        <span class="label secondary group-count">
          {peopleCount}
        </span>
      </div>
    </div>
  </div>
</div>

<style lang="scss">
  .trakt-credit-group-header {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    margin: 0;
    min-height: var(--ni-40);
    height: var(--ni-40);

    user-select: none;
  }

  .trakt-list-title,
  .trakt-list-header-content,
  .trakt-list-title-wrapper {
    display: flex;
    min-width: 0;
  }

  .trakt-list-title-wrapper {
    align-items: center;
    gap: var(--gap-xs);
  }

  .group-count {
    display: flex;
    gap: var(--gap-xs);
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;

    &::before {
      content: "·";
    }
  }

  .trakt-list-title {
    align-items: center;
    gap: var(--gap-xs);
  }

  .trakt-list-header-content {
    justify-content: space-between;
    width: 100%;
  }
</style>
