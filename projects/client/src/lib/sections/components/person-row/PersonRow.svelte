<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import type { ComponentProps, Snippet } from "svelte";

  /*
    One person in a drawer list: avatar, name over a quieter line, and an
    optional trailing column (a follow pill, a rating). Lives in a
    PersonList, whose columns it shares.
  */
  const {
    user,
    href,
    meta,
    trailing,
    footer,
    onclick,
  }: {
    user: ComponentProps<typeof UserAvatar>["user"] &
      Pick<UserProfile, "name">;
    href?: string;
    meta?: Snippet;
    trailing?: Snippet;
    footer?: Snippet;
    onclick?: () => void;
  } = $props();
</script>

<li class="trakt-person-row">
  <UserAvatar {user} />

  <Link {href} {onclick} color="inherit">
    <span class="person-copy">
      <span class="person-name ellipsis">{toDisplayableName(user)}</span>
      {#if meta}
        <span class="person-meta ellipsis">{@render meta()}</span>
      {/if}
      {#if footer}
        {@render footer()}
      {/if}
    </span>
  </Link>

  {#if trailing}
    <span class="person-trailing">{@render trailing()}</span>
  {/if}
</li>

<style lang="scss">
  .trakt-person-row {
    grid-column: 1 / -1;

    display: grid;
    grid-template-columns: subgrid;
    align-items: center;
    column-gap: var(--gap-m);

    padding: var(--ni-10) var(--ni-12);
    border-radius: var(--border-radius-l);

    transition: background-color var(--transition-increment) ease;

    &:hover {
      background: color-mix(in srgb, var(--color-foreground) 4%, transparent);
    }

    :global(.trakt-link) {
      min-inline-size: 0;
      text-decoration: none;
    }
  }

  .person-copy {
    min-inline-size: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-3);
  }

  .person-name {
    display: block;
    font-size: var(--font-size-person-name);
    font-weight: 700;
  }

  /* Through the row: Link pins its spans to its own colour at (0,2,1). */
  .trakt-person-row .person-meta {
    display: block;
    font-size: var(--font-size-person-meta);
    color: var(--color-text-secondary);
  }

  .person-trailing {
    grid-column: 3;
    display: grid;
  }
</style>
