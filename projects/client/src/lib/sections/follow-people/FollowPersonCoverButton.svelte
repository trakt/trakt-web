<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import FollowIcon from "$lib/components/icons/FollowIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import PersonCoverButton from "./_internal/PersonCoverButton.svelte";
  import { usePersonFollow } from "./usePersonFollow";

  const {
    person,
    source,
    onchange,
  }: {
    person: PersonSummary;
    source: string;
    onchange?: () => void;
  } = $props();

  const { isFollowed, setFollowed } = $derived(
    usePersonFollow({ person, source }),
  );
</script>

<PersonCoverButton
  placement="bottom"
  isPressed={$isFollowed}
  label={$isFollowed
    ? m.button_label_unfollow_person({ name: person.name })
    : m.button_label_follow_person({ name: person.name })}
  onclick={() => {
    onchange?.();
    setFollowed(!$isFollowed);
  }}
>
  {#if $isFollowed}
    <CheckIcon />
  {:else}
    <FollowIcon state="unfollowed" />
  {/if}
</PersonCoverButton>
