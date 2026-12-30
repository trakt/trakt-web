<script lang="ts">
  import { toTranslatedPosition } from "$lib/utils/formatting/string/toTranslatedPosition";
  import type { Snippet } from "svelte";
  import ResponsiveTitle from "./ResponsiveTitle.svelte";

  const {
    name,
    knownFor,
    actions,
    roleAction,
  }: {
    name: string;
    knownFor: string | Nil;
    actions?: Snippet;
    roleAction?: Snippet;
  } = $props();
</script>

<div class="trakt-person-title">
  {#if actions}
    <div class="person-title-row">
      <ResponsiveTitle title={name} />
      {@render actions()}
    </div>
  {:else}
    <ResponsiveTitle title={name} />
  {/if}

  {#if knownFor || roleAction}
    <div class="person-role-row">
      {#if knownFor}
        <p class="secondary">
          {toTranslatedPosition(knownFor)}
        </p>
      {/if}
      {@render roleAction?.()}
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-title {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    .person-title-row {
      display: flex;
      align-items: center;
      gap: var(--gap-xs);

      :global(.trakt-action-button svg) {
        width: var(--ni-24);
        height: var(--ni-24);
      }
    }

    .person-role-row {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
    }

    @include for-tablet-sm-and-below {
      align-items: center;

      :global(.trakt-responsive-title) {
        text-align: center;
      }
    }
  }
</style>
