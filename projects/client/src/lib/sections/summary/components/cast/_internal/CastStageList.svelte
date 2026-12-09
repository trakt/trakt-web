<script lang="ts">
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType.ts";
  import type { CastMember } from "$lib/requests/models/MediaCrew.ts";
  import CastMemberItem from "$lib/sections/lists/components/CastMemberItem.svelte";
  import CreditMemberItem from "$lib/sections/lists/components/CreditMemberItem.svelte";
  import CreditGroupHeader from "$lib/sections/summary/components/CreditGroupHeader.svelte";
  import type { CreditGroup } from "$lib/sections/summary/models/CreditGroup.ts";
  import { toCreditMemberKey } from "../../toCreditMemberKey.ts";
  import { toCastMember } from "./toCastMember.ts";

  type CastStageListProps = {
    groups: ReadonlyArray<CreditGroup>;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    toHeaderId: (group: { id: string }) => string;
    castByKey: ReadonlyMap<string, CastMember>;
    flipDelays: ReadonlyMap<string, number>;
  };

  const {
    groups,
    type,
    spoiler,
    toHeaderId,
    castByKey,
    flipDelays,
  }: CastStageListProps = $props();
</script>

<div class="cast-stage-list">
  {#each groups as group (group.id)}
    <section class="cast-stage-group">
      <CreditGroupHeader
        id={toHeaderId(group)}
        label={group.label}
        count={group.members.length}
      />

      <div
        class="cast-stage-items"
        data-layout={group.type === "crew" ? "rows" : "cards"}
        role="list"
        aria-labelledby={toHeaderId(group)}
      >
        {#each group.members as member (toCreditMemberKey(member))}
          {@const castMember =
            group.type === "crew"
              ? null
              : toCastMember({ member, source: castByKey.get(member.key) })}
          {#if castMember}
            <div role="listitem" class="cast-stage-card">
              <CastMemberItem
                {castMember}
                {type}
                {spoiler}
                flipDelayMs={flipDelays.get(member.key)}
              />
            </div>
          {:else}
            <CreditMemberItem
              {member}
              {type}
              {spoiler}
              variant="row"
            />
          {/if}
        {/each}
      </div>
    </section>
  {/each}
</div>

<style lang="scss">
  .cast-stage-list {
    --cast-stage-gap: var(--gap-m);
    --cast-stage-columns: 4;
    --cast-stage-card-width: calc(
      (100cqw - (var(--cast-stage-columns) - 1) * var(--cast-stage-gap)) /
        var(--cast-stage-columns)
    );

    display: flex;
    flex-direction: column;
    gap: var(--gap-l);

    @container stage-sheet (min-width: 40rem) {
      --cast-stage-columns: 5;
    }

    @container stage-sheet (min-width: 52rem) {
      --cast-stage-columns: 6;
    }
  }

  .cast-stage-group {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .cast-stage-items {
    display: grid;
    gap: var(--cast-stage-gap);

    &[data-layout="cards"] {
      grid-template-columns: repeat(
        var(--cast-stage-columns),
        minmax(0, 1fr)
      );
    }

    &[data-layout="rows"] {
      grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
      column-gap: var(--gap-m);
      row-gap: 0;
    }
  }

  .cast-stage-card {
    --width-override-card: 100%;
    --height-override-card-cover: calc(var(--cast-stage-card-width) * 1.1);
    --height-override-card: calc(
      var(--height-override-card-cover) + var(--ni-56)
    );

    min-inline-size: 0;

    :global(.trakt-card-footer) {
      align-items: flex-start;
      padding-inline: 0;
    }

    :global(.trakt-card-footer > *) {
      min-inline-size: 0;
    }

    :global(.trakt-cast-name) {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }
</style>
