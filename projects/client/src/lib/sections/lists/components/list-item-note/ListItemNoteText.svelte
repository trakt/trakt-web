<script lang="ts">
  import type { Attachment } from "svelte/attachments";

  const { notes }: { notes: string } = $props();

  let hasMoreAbove = $state(false);
  let hasMoreBelow = $state(false);

  const trackScrollEdges: Attachment<HTMLElement> = (node) => {
    let frame: number | null = null;

    const measure = () => {
      frame = null;
      hasMoreAbove = node.scrollTop > 1;
      hasMoreBelow = node.scrollTop + node.clientHeight < node.scrollHeight - 1;
    };

    const schedule = () => {
      frame ??= requestAnimationFrame(measure);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    node.addEventListener("scroll", schedule, { passive: true });

    return () => {
      observer.disconnect();
      node.removeEventListener("scroll", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  };
</script>

<div class="trakt-list-item-note-text">
  <p
    class="note-body small"
    class:has-more-above={hasMoreAbove}
    class:has-more-below={hasMoreBelow}
    {@attach trackScrollEdges}
  >
    {notes}
  </p>
</div>

<style>
  .trakt-list-item-note-text {
    display: flex;
    flex-direction: column;

    min-height: 0;

    .note-body {
      --note-fade-start: var(--ni-0);
      --note-fade-end: var(--ni-0);

      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;

      white-space: pre-line;
      overflow-wrap: anywhere;

      mask-image: linear-gradient(
        to bottom,
        transparent 0,
        black var(--note-fade-start),
        black calc(100% - var(--note-fade-end)),
        transparent 100%
      );

      &::-webkit-scrollbar {
        display: none;
      }

      &.has-more-above {
        --note-fade-start: var(--ni-16);
      }

      &.has-more-below {
        --note-fade-end: var(--ni-24);
      }
    }
  }
</style>
