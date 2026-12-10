<script lang="ts">
  import NoveltySwitch from "$lib/components/toggles/NoveltySwitch.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { resolveUpcomingYear } from "$lib/features/theme/utils/resolveUpcomingYear.ts";
  import NewYearIcon from "../icons/NewYearIcon.svelte";

  const { isEnabled, onToggle }: { isEnabled: boolean; onToggle: () => void } =
    $props();

  const upcomingYear = resolveUpcomingYear();
</script>

<div class="trakt-new-year-toggle">
  <NoveltySwitch
    label={m.switch_label_toggle_new_year_filters()}
    innerText={`${isEnabled ? upcomingYear : upcomingYear - 1}`}
    checked={isEnabled}
    color="default"
    onclick={onToggle}
  >
    {#snippet icon()}
      <NewYearIcon />
    {/snippet}
  </NoveltySwitch>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-new-year-toggle {
    --custom-width: var(--ni-80);

    @include for-tablet-sm-and-below {
      --custom-width: var(--ni-74);
    }
  }
</style>
