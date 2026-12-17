<script lang="ts">
  import { page } from "$app/state";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { SHARE_TYPE_DIMENSIONS } from "$lib/features/share/models/ShareType";
  import { useShareSheet } from "$lib/features/social-hub/useShareSheet";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import YirScene from "../scenes/YirScene.svelte";
  import { canShareImageFile } from "$lib/features/share/canShareImageFile";
  import { shareImageFile } from "$lib/features/share/shareImageFile";
  import { toYirShareSheet } from "./toYirShareSheet";
  import type { YirShareOwner } from "./YirShareOwner";
  import YirShareTile from "./YirShareTile.svelte";

  const {
    id,
    index,
    owner,
    year,
  }: { id: string; index: number; owner: YirShareOwner; year: number } =
    $props();

  const SOURCE = { id: "yir", type: "link" } as const;
  const { width, height } = SHARE_TYPE_DIMENSIONS["open-graph"];

  const imageUrl = $derived(
    UrlBuilder.api.yirShareableImage({
      slug: owner.slug,
      year,
      shape: "og",
      slurm: owner.isPrivate ? owner.slurm : undefined,
    }),
  );

  const sheet = $derived(
    toYirShareSheet({
      slug: owner.slug,
      name: owner.name,
      year,
      origin: page.url.origin,
      hasImages: true,
    }),
  );
  const alt = $derived(
    m.page_title_user_year_in_review({ name: owner.name, year: String(year) }),
  );

  const { open: openShareSheet } = useShareSheet();
  const { trackShare } = useShare(SOURCE);
  const { notify } = useActionToast();

  let file = $state<File>();

  const canShare = $derived(
    !owner.isPrivate || (file ? canShareImageFile(file) : false),
  );

  const shareImage = (image: File) =>
    shareImageFile({ file: image, title: sheet.title })
      .then((isShared) => isShared && trackShare())
      .catch(() =>
        notify({ message: m.yir_2026_share_failed(), variant: "error" }),
      );

  const share = () => {
    if (!owner.isPrivate) {
      openShareSheet(sheet);
      return;
    }

    if (file) shareImage(file);
  };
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
    {#key imageUrl}
      <YirShareTile
        label={alt}
        {alt}
        src={imageUrl}
        fileName={`trakt-${year}.jpg`}
        ratio={width / height}
        onready={(ready) => (file = ready)}
      >
        {#snippet actions()}{/snippet}
      </YirShareTile>
    {/key}

    {#if canShare}
      <button class="yir-share-button" type="button" onclick={share}>
        <ShareIconExperiment />
        <span class="yir-share-button-label">{m.button_text_share()}</span>
      </button>
    {/if}
  </div>
</YirScene>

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
