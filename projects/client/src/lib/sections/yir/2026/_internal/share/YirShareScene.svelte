<script lang="ts">
  import { page } from "$app/state";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { SHARE_TYPE_DIMENSIONS } from "$lib/features/share/models/ShareType";
  import YirScene from "../scenes/YirScene.svelte";
  import { toYirCardImage } from "./toYirCardImage";
  import { toYirShareSheet } from "./toYirShareSheet";
  import YirShareDrawer from "./YirShareDrawer.svelte";
  import type { YirShareOwner } from "./YirShareOwner";
  import YirShareTile from "./YirShareTile.svelte";

  const {
    id,
    index,
    owner,
    year,
  }: { id: string; index: number; owner: YirShareOwner; year: number } =
    $props();

  const { width, height } = SHARE_TYPE_DIMENSIONS["open-graph"];

  const cardImage = $derived(toYirCardImage({ owner, year }));

  const sheet = $derived(
    toYirShareSheet({
      slug: owner.slug,
      name: owner.name,
      year,
      origin: page.url.origin,
      hasImages: true,
      isPrivate: owner.isPrivate,
      slurm: owner.isPrivate ? owner.slurm : undefined,
    }),
  );
  const alt = $derived(
    m.page_title_user_year_in_review({ name: owner.name, year: String(year) }),
  );

  let isShareOpen = $state(false);
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_share_kicker()}
  title={m.yir_2026_share_title()}
  lead={owner.isPrivate
    ? undefined
    : m.yir_2026_share_lead_link({ year: String(year) })}
>
  <div class="yir-share" data-reveal style:--d="calc(var(--yir-beat) * 2)">
    {#key cardImage.url}
      <YirShareTile
        label={alt}
        {alt}
        src={cardImage.url}
        fileName={cardImage.fileName}
        ratio={width / height}
      >
        {#snippet actions()}{/snippet}
      </YirShareTile>
    {/key}

    <button
      class="yir-share-button"
      type="button"
      onclick={() => (isShareOpen = true)}
    >
      <ShareIconExperiment />
      <span class="yir-share-button-label">{m.button_text_share()}</span>
    </button>
  </div>
</YirScene>

{#if isShareOpen}
  <YirShareDrawer {sheet} onClose={() => (isShareOpen = false)} />
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-share {
    --yir-share-footer-display: none;

    position: relative;
    display: grid;
    gap: var(--ni-24);
    width: min(100%, var(--ni-640));
    margin-inline: auto;

    &::before {
      content: "";
      position: absolute;
      inset: -15%;
      z-index: -1;
      background: radial-gradient(
        closest-side,
        color-mix(in srgb, var(--color-yir-accent) 22%, transparent),
        transparent
      );
      pointer-events: none;
    }
  }

  .yir-share-button {
    -webkit-tap-highlight-color: transparent;
    display: inline-flex;
    justify-self: center;
    align-items: center;
    gap: var(--ni-6);
    padding: var(--ni-12) var(--ni-24);
    border: var(--ni-2) solid var(--color-yir-accent);
    border-radius: var(--border-radius-xxl);
    background-color: color-mix(
      in srgb,
      var(--color-yir-accent) 12%,
      transparent
    );
    color: var(--color-yir-accent);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    transition:
      scale var(--transition-increment) ease-out,
      background-color var(--transition-increment) ease-out;

    :global(svg) {
      flex: none;
      width: 1.25em;
      height: 1.25em;
      margin-inline-start: calc(-1 * var(--ni-4));
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-primary);
      outline-offset: var(--ni-2);
    }

    &:active {
      scale: 0.96;
    }

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-yir-accent) 24%,
          transparent
        );
      }
    }
  }

  .yir-share-button-label {
    font-weight: 700;
    color: inherit;
  }
</style>
