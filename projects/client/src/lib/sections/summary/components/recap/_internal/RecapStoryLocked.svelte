<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import LockedTimelinePreview from "../../_internal/LockedTimelinePreview.svelte";
</script>

<div class="trakt-recap-story-locked">
  <LockedTimelinePreview node="dot" />

  <UpsellCta source="season-recap" title={m.tab_text_recap_story()}>
    {m.text_recap_upsell_story()}
  </UpsellCta>
</div>

<style lang="scss">
  .trakt-recap-story-locked {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }
</style>
