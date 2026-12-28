<script lang="ts">
  import AboutIcon from "$lib/components/icons/AboutIcon.svelte";
  import CalendarIcon from "$lib/components/icons/CalendarIcon.svelte";
  import EmailIcon from "$lib/components/icons/EmailIcon.svelte";
  import GlobeIcon from "$lib/components/icons/GlobeIcon.svelte";
  import IdIcon from "$lib/components/icons/IdIcon.svelte";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import ProfileIcon from "$lib/components/icons/ProfileIcon.svelte";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { formatLocalDate } from "$lib/utils/date/formatLocalDate.ts";
  import { toHumanDay } from "$lib/utils/formatting/date/toHumanDay.ts";
  import EmailSettings from "./_internal/EmailSettings.svelte";
  import PasskeyRow from "./_internal/PasskeyRow.svelte";
  import SettingInputDrawer from "./_internal/SettingInputDrawer.svelte";
  import { toSaveResult } from "./_internal/toSaveResult.ts";
  import SettingSwitch from "./_internal/SettingSwitch.svelte";
  import SettingsGroupCard from "./_internal/SettingsGroupCard.svelte";
  import SettingsGroupRow from "./_internal/SettingsGroupRow.svelte";
  import { useSettings } from "./_internal/useSettings.ts";
  import { useVipHref } from "$lib/features/upsell/useVipHref";

  const vipHref = useVipHref();

  const { profile, email, isSavingSettings } = useSettings();

  const promptMap = $derived({
    name: {
      type: "input" as const,
      title: m.input_prompt_display_name(),
      currentValue: $profile.displayName,
      name: m.text_display_name(),
      isRequired: true,
      onSave: async (value: string) =>
        toSaveResult({
          save: () => $profile.set({ name: value }),
          refusedMessage: m.error_text_failed_update(),
        }),
    },
    username: {
      type: "input" as const,
      title: m.input_prompt_username(),
      currentValue: $profile.username,
      name: m.text_username(),
      isRequired: true,
      onSave: async (value: string) =>
        toSaveResult({
          save: () => $profile.set({ username: value }),
          refusedMessage: m.error_text_username(),
        }),
    },
    email: {
      type: "input" as const,
      title: m.input_prompt_email(),
      currentValue: $email.value ?? "",
      name: m.text_display_email(),
      isRequired: true,
      onSave: async (value: string) =>
        toSaveResult({
          save: () => $email.set(value),
          refusedMessage: m.error_text_email(),
        }),
    },
    location: {
      type: "input" as const,
      title: m.input_prompt_location(),
      currentValue: $profile.location,
      name: m.text_location(),
      isRequired: true,
      onSave: async (value: string) =>
        toSaveResult({
          save: () => $profile.set({ location: value }),
          refusedMessage: m.error_text_failed_update(),
        }),
    },
    about: {
      type: "textarea" as const,
      title: m.input_prompt_about(),
      currentValue: $profile.about,
      name: m.text_about(),
      isRequired: false,
      onSave: async (value: string) =>
        toSaveResult({
          save: () => $profile.set({ about: value }),
          refusedMessage: m.error_text_failed_update(),
        }),
    },
    birthday: {
      type: "datepicker" as const,
      title: m.input_prompt_birthday(),
      label: m.button_label_change_birthday(),
      currentValue: $profile.birthday ?? undefined,
      name: m.text_birthday(),
      isRequired: true,
      onSave: async (date: Date) =>
        toSaveResult({
          save: () =>
            $profile.set({ dob: date ? formatLocalDate(date) : null }),
          refusedMessage: m.error_text_failed_update(),
        }),
    },
  });

  type ProfileField = keyof typeof promptMap;
  let activeField = $state<ProfileField>();

  const birthdayLabel = $derived(
    $profile.birthday
      ? toHumanDay({ date: $profile.birthday, locale: getLocale() })
      : "",
  );
</script>

<div class="trakt-account-settings">
  <SettingsGroupCard title={m.header_account_details()}>
    <SettingsGroupRow
      title={m.text_display_name()}
      label={m.button_label_change_display_name()}
      value={$profile.displayName}
      onclick={() => (activeField = "name")}
      disabled={$isSavingSettings}
      variant="button"
    >
      {#snippet icon()}<IdIcon />{/snippet}
    </SettingsGroupRow>

    <SettingsGroupRow
      title={m.text_username()}
      label={m.button_label_change_username()}
      value={$profile.username ? `@${$profile.username}` : ""}
      onclick={() => (activeField = "username")}
      disabled={$isSavingSettings}
      variant="button"
    >
      {#snippet icon()}<ProfileIcon />{/snippet}
    </SettingsGroupRow>

    {#if $email.value}
      <SettingsGroupRow
        title={m.text_display_email()}
        label={m.button_label_change_email()}
        value={$email.value ?? ""}
        onclick={() => (activeField = "email")}
        disabled={$isSavingSettings}
        variant="button"
      >
        {#snippet icon()}<EmailIcon />{/snippet}
      </SettingsGroupRow>
    {/if}

    <SettingsGroupRow
      title={m.text_birthday()}
      label={m.button_label_change_birthday()}
      value={birthdayLabel}
      onclick={() => (activeField = "birthday")}
      disabled={$isSavingSettings}
      variant="button"
    >
      {#snippet icon()}<CalendarIcon />{/snippet}
    </SettingsGroupRow>

    <SettingsGroupRow
      title={m.text_location()}
      label={m.button_label_change_location()}
      value={$profile.location}
      onclick={() => (activeField = "location")}
      disabled={$isSavingSettings}
      variant="button"
    >
      {#snippet icon()}<GlobeIcon />{/snippet}
    </SettingsGroupRow>

    <SettingsGroupRow
      title={m.text_about()}
      label={m.button_label_change_about()}
      description={$profile.about}
      onclick={() => (activeField = "about")}
      disabled={$isSavingSettings}
      variant="button"
    >
      {#snippet icon()}<AboutIcon />{/snippet}
    </SettingsGroupRow>

    <SettingsGroupRow title={m.text_private_account()} variant="custom">
      {#snippet icon()}<LockIcon />{/snippet}
      <SettingSwitch
        label={m.switch_label_private()}
        checked={$profile.isPrivate}
        onToggle={$profile.setPrivate}
        disabled={$isSavingSettings}
      />
    </SettingsGroupRow>

    <SettingsGroupRow
      title={m.button_text_manage_subscription()}
      href={vipHref("account-settings")}
      variant="link"
    >
      {#snippet icon()}<StarIcon fill="none" />{/snippet}
    </SettingsGroupRow>
  </SettingsGroupCard>

  <SettingsGroupCard title={m.header_account_security()}>
    <PasskeyRow />
  </SettingsGroupCard>

  <EmailSettings />
</div>

{#if activeField}
  <SettingInputDrawer
    {...promptMap[activeField]}
    onClose={() => (activeField = undefined)}
    isSaving={$isSavingSettings}
  />
{/if}

<style lang="scss">
  .trakt-account-settings {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xl);
  }
</style>
