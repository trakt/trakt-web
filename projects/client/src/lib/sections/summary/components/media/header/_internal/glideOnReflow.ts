const GLIDE = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';

/*
  A centred row whose columns hug their content moves when late data widens
  one of them ("● 61 watching now" landing in Social re-centres the whole
  strip). This plays that move as a glide instead of a jump: when a column
  changes size, the row is drawn back where it was and eased to where it now
  sits. Transform only. A change in the row's own width (the window
  resizing) and reduced motion just move.

  The offset is written inline inside the ResizeObserver callback, which runs
  after layout and before paint, so the frame that would have jumped paints
  the old position; the next frame transitions it away. Positions come from
  offsetLeft, which ignores transforms, and a change mid-glide adds the
  offset still on screen, so it picks up from where the row is drawn.
*/
export function glideOnReflow(row: HTMLElement) {
  if (typeof ResizeObserver === 'undefined') {
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastLeft: number | null = null;
  let lastWidth: number | null = null;
  let frame = 0;

  const resizeObserver = new ResizeObserver(() => {
    const first = row.firstElementChild;
    if (!(first instanceof HTMLElement)) {
      return;
    }

    const left = first.offsetLeft;
    const width = row.offsetWidth;
    const shift = lastLeft === null ? 0 : lastLeft - left;
    const isRowResize = lastWidth !== null && width !== lastWidth;

    lastLeft = left;
    lastWidth = width;

    /* While the strip is still settling it is hidden; nothing to glide. */
    const isSettling = row.dataset.strip === 'pending';

    if (
      Math.abs(shift) < 1 ||
      isRowResize ||
      isSettling ||
      reducedMotion.matches
    ) {
      return;
    }

    const onScreen = new DOMMatrixReadOnly(getComputedStyle(row).transform).m41;

    cancelAnimationFrame(frame);
    row.style.transition = 'none';
    row.style.transform = `translateX(${shift + onScreen}px)`;

    frame = requestAnimationFrame(() => {
      row.style.transition = GLIDE;
      row.style.transform = '';
    });
  });

  const observeColumns = () => {
    resizeObserver.observe(row);
    Array.from(row.children).forEach((column) =>
      resizeObserver.observe(column),
    );
  };

  /* Columns that render late join the watch; only the child list, no reads. */
  const columnObserver = new MutationObserver(observeColumns);

  observeColumns();
  columnObserver.observe(row, { childList: true });

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    columnObserver.disconnect();
  };
}
