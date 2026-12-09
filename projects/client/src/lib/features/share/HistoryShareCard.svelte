<svelte:options css="injected" />

<script lang="ts">
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import StarIcon from "$lib/components/icons/StarIcon.svelte";
  import { toHistoryShareVisibility } from "./_internal/toHistoryShareVisibility.ts";
  import TraktLogoText from "./assets/TraktLogoText.svelte";
  import type { HistoryShareData } from "./models/HistoryShareData.ts";
  import type { HistoryShareToggles } from "./models/HistoryShareToggles.ts";

  type HistoryShareCardProps = HistoryShareToggles & {
    data: HistoryShareData;
    scale?: number;
  };

  const {
    data,
    showRating,
    showReview,
    showDate,
    showRewatch,
    showNote,
    scale = 3,
  }: HistoryShareCardProps = $props();

  const CARD_WIDTH = 360;
  const CARD_HEIGHT = 640;
  const WIDE_IMAGE_HEIGHT = 316;
  const POSTER_TOP = 28;
  const POSTER_WIDTH = 156;
  const POSTER_HEIGHT = 234;

  const RING_FILLS = {
    free: "linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0.28))",
    vip: "conic-gradient(from 180deg, #6a45e6 0deg, #6a45e6 120deg, #b07bff 215deg, #6a45e6 290deg, #6a45e6 360deg)",
    pro: "conic-gradient(from 180deg, #c2287f 0deg, #c2287f 120deg, #ff6fb5 215deg, #c2287f 290deg, #c2287f 360deg)",
    veteran:
      "conic-gradient(from 180deg, #0d8a6c 0deg, #0d8a6c 120deg, #3fd1a0 215deg, #0d8a6c 290deg, #0d8a6c 360deg)",
    elite:
      "conic-gradient(from 180deg, #1f5fd8 0deg, #1f5fd8 120deg, #4fb4ff 215deg, #1f5fd8 290deg, #1f5fd8 360deg)",
    legend:
      "conic-gradient(from 180deg, #8a6000 0deg, #b88600 70deg, #ffe27a 150deg, #fff6cc 175deg, #e0a800 210deg, #8a6000 300deg, #8a6000 360deg)",
  } as const;

  const view = $derived(
    toHistoryShareVisibility({
      data,
      toggles: { showRating, showReview, showDate, showRewatch, showNote },
    }),
  );

  const isPoster = $derived(data.imageKind === "poster" && !!data.imageUrl);
  const imageHeight = $derived(
    isPoster ? POSTER_TOP + POSTER_HEIGHT : WIDE_IMAGE_HEIGHT,
  );
  const reviewLines = $derived(isPoster ? (data.showTitle ? 3 : 4) : 5);
  const initial = $derived(
    data.user.name.replace(/^@/, "").at(0)?.toUpperCase() ?? "",
  );
</script>

<div
  class="history-share-frame"
  style="width: {CARD_WIDTH * scale}px; height: {CARD_HEIGHT * scale}px;"
>
  <div
    class="history-share-card"
    data-image={isPoster ? "poster" : "wide"}
    style="width: {CARD_WIDTH}px; height: {CARD_HEIGHT}px; transform: scale({scale});"
  >
    {#if data.imageUrl && isPoster}
      <img
        class="history-share-blur"
        src={data.imageUrl}
        alt=""
        style="height: {imageHeight + 120}px;"
      />
      <div class="history-share-blur-fade"></div>
      <img
        class="history-share-tile"
        src={data.imageUrl}
        alt=""
        style="top: {POSTER_TOP}px; width: {POSTER_WIDTH}px; height: {POSTER_HEIGHT}px; left: {(CARD_WIDTH - POSTER_WIDTH) / 2}px;"
      />
    {:else if data.imageUrl}
      <img
        class="history-share-wide"
        src={data.imageUrl}
        alt=""
        style="height: {imageHeight}px;"
      />
      <div
        class="history-share-wide-fade"
        style="top: {imageHeight - 110}px;"
      ></div>
    {/if}

    <div class="history-share-pill-row" style="top: {imageHeight - 14}px;">
      <div class="history-share-pill">
        <div class="history-share-pill-icon">
          <TrackIcon size="small" state="watched" />
        </div>
        <span class="history-share-pill-label">{data.watchedLabel}</span>
      </div>
    </div>

    <div class="history-share-body" style="top: {imageHeight + 20}px;">
      <span class="history-share-kicker">{view.kicker}</span>
      {#if data.showTitle}
        <span class="history-share-show">{data.showTitle}</span>
      {/if}
      <span class="history-share-title">{data.title}</span>
      {#if view.review}
        <span
          class="history-share-review"
          style="line-clamp: {reviewLines}; -webkit-line-clamp: {reviewLines};"
          >“{view.review}”</span
        >
      {/if}
      {#if view.note}
        <span class="history-share-note">{view.note}</span>
      {/if}
      <div class="history-share-rating-zone">
        {#if view.stars}
          <div class="history-share-rating">
            <span class="history-share-rating-number">{view.stars}</span>
            <div class="history-share-rating-star">
              <StarIcon fill="full" />
            </div>
          </div>
        {/if}
      </div>
    </div>

    <div class="history-share-footer">
      <div class="history-share-user">
        <div
          class="history-share-ring"
          style="background: {RING_FILLS[data.user.tier]};"
        >
          {#if data.user.avatarUrl}
            <img
              class="history-share-avatar"
              src={data.user.avatarUrl}
              alt=""
            />
          {:else}
            <div class="history-share-avatar">{initial}</div>
          {/if}
        </div>
        <div class="history-share-user-text">
          <span class="history-share-user-name">{data.user.name}</span>
          {#if view.ordinal}
            <span class="history-share-ordinal">{view.ordinal}</span>
          {/if}
        </div>
      </div>
      <div class="history-share-logo">
        <TraktLogoText />
      </div>
    </div>
  </div>
</div>

<style>
  .history-share-frame {
    position: relative;
    display: flex;
    overflow: hidden;
    flex-shrink: 0;
  }

  .history-share-card {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    overflow: hidden;
    box-sizing: border-box;
    transform-origin: 0 0;
    background: #15151b;
    color: #ffffff;
  }

  .history-share-wide {
    position: absolute;
    top: 0;
    left: 0;
    width: 360px;
    object-fit: cover;
  }

  .history-share-wide-fade {
    position: absolute;
    left: 0;
    width: 360px;
    height: 111px;
    background: linear-gradient(
      180deg,
      rgba(21, 21, 27, 0) 0%,
      rgba(21, 21, 27, 1) 100%
    );
  }

  .history-share-blur {
    position: absolute;
    top: -40px;
    left: -40px;
    width: 440px;
    object-fit: cover;
    filter: blur(40px);
    opacity: 0.9;
  }

  .history-share-blur-fade {
    position: absolute;
    top: 0;
    left: 0;
    width: 360px;
    height: 480px;
    background: linear-gradient(
      180deg,
      rgba(21, 21, 27, 0.05) 0%,
      rgba(21, 21, 27, 1) 70%
    );
  }

  .history-share-tile {
    position: absolute;
    object-fit: cover;
    border-radius: 12px;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
  }

  .history-share-pill-row {
    position: absolute;
    left: 0;
    width: 360px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .history-share-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 14px;
    box-sizing: border-box;
    border-radius: 14px;
    background: #ffffff;
    color: #15151b;
  }

  .history-share-pill-icon {
    display: flex;
    width: 14px;
    height: 14px;
  }

  .history-share-pill-icon :global(svg) {
    width: 14px;
    height: 14px;
  }

  .history-share-pill-icon :global(.icon-path.hidden) {
    display: none;
  }

  .history-share-pill-label {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 1.2px;
    text-transform: uppercase;
  }

  .history-share-body {
    position: absolute;
    left: 0;
    width: 360px;
    bottom: 76px;
    box-sizing: border-box;
    padding: 0 24px;
    display: flex;
    flex-direction: column;
  }

  .history-share-kicker {
    flex-shrink: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.8px;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.5);
  }

  .history-share-show {
    flex-shrink: 0;
    margin-top: 8px;
    font-size: 13px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.72);
    line-clamp: 1;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }

  .history-share-title {
    flex-shrink: 0;
    margin-top: 4px;
    font-size: 28px;
    line-height: 31px;
    font-weight: 800;
    letter-spacing: -0.4px;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }

  .history-share-review {
    flex-shrink: 0;
    margin-top: 12px;
    font-size: 15px;
    line-height: 21px;
    font-style: italic;
    color: rgba(255, 255, 255, 0.72);
    line-clamp: 5;
    -webkit-line-clamp: 5;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }

  .history-share-note {
    flex-shrink: 0;
    margin-top: 10px;
    padding-left: 10px;
    border-left: 2px solid rgba(255, 255, 255, 0.3);
    font-size: 12px;
    line-height: 17px;
    color: rgba(255, 255, 255, 0.6);
    line-clamp: 3;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }

  .history-share-rating-zone {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 0;
    width: 100%;
  }

  .history-share-rating {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }

  .history-share-rating-number {
    font-size: 76px;
    line-height: 84px;
    font-weight: 900;
    color: transparent;
    background-image: linear-gradient(
      180deg,
      #ffffff 0%,
      rgba(255, 255, 255, 0.55) 100%
    );
    background-clip: text;
  }

  .history-share-rating-star {
    display: flex;
    width: 54px;
    height: 54px;
    color: #ffffff;
    filter: drop-shadow(0 0 14px rgba(255, 255, 255, 0.45));
  }

  .history-share-rating-star :global(svg) {
    width: 54px;
    height: 54px;
  }

  .history-share-footer {
    position: absolute;
    left: 24px;
    right: 24px;
    bottom: 0;
    height: 76px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
  }

  .history-share-user {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .history-share-ring {
    display: flex;
    width: 38px;
    height: 38px;
    padding: 2px;
    box-sizing: border-box;
    border-radius: 50%;
  }

  .history-share-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    box-sizing: border-box;
    border: 2px solid #15151b;
    border-radius: 50%;
    background: #1b2b36;
    object-fit: cover;
    font-size: 14px;
    font-weight: 800;
  }

  .history-share-user-text {
    display: flex;
    flex-direction: column;
  }

  .history-share-user-name {
    font-size: 13px;
    font-weight: 700;
    max-width: 130px;
    line-clamp: 1;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }

  .history-share-ordinal {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.5);
  }

  .history-share-logo {
    display: flex;
    width: 96px;
    height: 23px;
    color: #ffffff;
  }

  .history-share-logo :global(svg) {
    width: 100%;
    height: 100%;
  }

  .history-share-card[data-image="poster"] .history-share-body {
    align-items: center;
    text-align: center;
  }

  .history-share-card[data-image="wide"] .history-share-rating-zone {
    justify-content: flex-start;
  }

  .history-share-card[data-image="poster"] .history-share-note {
    text-align: start;
  }
</style>
