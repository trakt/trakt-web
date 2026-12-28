<script lang="ts">
  import HideIcon from "$lib/components/icons/HideIcon.svelte";
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import ShowIcon from "$lib/components/icons/ShowIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import SettingSwitch from "./SettingSwitch.svelte";
  import SettingsGroupCard from "./SettingsGroupCard.svelte";
  import SettingsGroupRow from "./SettingsGroupRow.svelte";
  import { useSettings } from "./useSettings.ts";

  const { watchAgain, spoilers, ratingPrompt, isSavingSettings } =
    useSettings();
</script>

<SettingsGroupCard title={m.header_behavior()}>
  <SettingsGroupRow
    title={m.text_show_spoilers()}
    description={m.description_behavior()}
    variant="custom"
  >
    {#snippet icon()}
      {#if $spoilers.isHidden}
        <HideIcon />
      {:else}
        <ShowIcon />
      {/if}
    {/snippet}
    <SettingSwitch
      label={m.switch_label_spoilers()}
      checked={!$spoilers.isHidden}
      onToggle={(isShown) => $spoilers.set(!isShown)}
      disabled={$isSavingSettings}
    />
  </SettingsGroupRow>

  <SettingsGroupRow
    title={m.text_settings_enable_multiple_plays()}
    description={m.text_settings_enable_multiple_plays_description()}
    variant="custom"
  >
    {#snippet icon()}<TrackIcon />{/snippet}
    <SettingSwitch
      label={m.switch_label_multiple_watches()}
      checked={$watchAgain.hasWatchAgain}
      onToggle={$watchAgain.set}
      disabled={$isSavingSettings}
    />
  </SettingsGroupRow>

  <SettingsGroupRow
    title={m.text_settings_show_rating_prompt()}
    description={m.text_settings_show_rating_prompt_description()}
    variant="custom"
  >
    {#snippet icon()}<RatingIcon />{/snippet}
    <SettingSwitch
      label={m.switch_label_rating_prompt()}
      checked={$ratingPrompt.showRatingPrompt}
      onToggle={$ratingPrompt.set}
      disabled={$isSavingSettings}
    />
  </SettingsGroupRow>
</SettingsGroupCard>
