<script lang="ts">
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { useMarkAsWatched } from "$lib/sections/media-actions/mark-as-watched/useMarkAsWatched";

  const {
    episode,
    show,
    title,
  }: { episode: EpisodeProgressEntry; show: ShowEntry; title: string } =
    $props();

  const HOLD_DURATION_MS = 600;

  const showTarget = $derived({ type: "show" as const, media: show });
  const { markAsWatched: markShowAsWatched } = $derived(
    useMarkAsWatched(showTarget),
  );

  /*
    A completed hold goes through the same confirmation as marking a whole
    show anywhere else, so an accidental press never logs a season silently.
  */
  const { confirm } = useConfirm();
  const confirmShowAsWatched = $derived(
    confirm({
      type: ConfirmationType.MarkAsWatched,
      title: show.title,
      target: showTarget,
      onConfirm: () => markShowAsWatched(),
    }),
  );

  let isHolding = $state(false);

  /*
    Tap marks the next episode (the button's own click); holding past the
    threshold marks the show instead, and the click that ends the hold is
    swallowed so the episode is not marked on top of it.
  */
  const holdToMarkShow = (node: HTMLElement) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let hasHeld = false;

    const cancel = () => {
      clearTimeout(timer);
      isHolding = false;
    };

    const start = (event: PointerEvent) => {
      if (event.button !== 0) return;

      cancel();
      hasHeld = false;
      isHolding = true;
      timer = setTimeout(() => {
        isHolding = false;
        hasHeld = true;
        confirmShowAsWatched();
      }, HOLD_DURATION_MS);
    };

    const swallowClick = (event: MouseEvent) => {
      if (!hasHeld) return;

      hasHeld = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const blockContextMenu = (event: Event) => {
      if (isHolding) event.preventDefault();
    };

    node.addEventListener("pointerdown", start);
    node.addEventListener("pointerup", cancel);
    node.addEventListener("pointerleave", cancel);
    node.addEventListener("pointercancel", cancel);
    node.addEventListener("click", swallowClick, { capture: true });
    node.addEventListener("contextmenu", blockContextMenu);

    return () => {
      cancel();
      node.removeEventListener("pointerdown", start);
      node.removeEventListener("pointerup", cancel);
      node.removeEventListener("pointerleave", cancel);
      node.removeEventListener("pointercancel", cancel);
      node.removeEventListener("click", swallowClick, { capture: true });
      node.removeEventListener("contextmenu", blockContextMenu);
    };
  };
</script>

<div
  class="trakt-continue-watching-check"
  data-holding={isHolding}
  {@attach holdToMarkShow}
>
  <MarkAsWatchedAction
    mode="act"
    style="action"
    type="episode"
    {title}
    media={episode}
    {show}
  />
</div>

<style lang="scss">
  /*
    The 44px box hangs past the card's edge so the glyph, not the box, lines
    up with the still above it.
  */
  .trakt-continue-watching-check {
    flex: none;
    margin-inline-end: calc(-1 * (var(--ni-12) + var(--ni-1)));

    :global(.trakt-action-button) {
      --button-size: var(--ni-44);
    }

    -webkit-touch-callout: none;
    user-select: none;
    touch-action: manipulation;

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
      overflow: visible;
    }

    :global(svg path[stroke]) {
      fill: transparent;
      transition: fill var(--transition-increment) linear;
    }

    &[data-holding="true"] :global(svg path[stroke]) {
      fill: currentColor;
      transition-duration: 600ms;
    }

    @media (prefers-reduced-motion: reduce) {
      &[data-holding="true"] :global(svg path[stroke]) {
        transition-duration: 0ms;
      }
    }
  }
</style>
