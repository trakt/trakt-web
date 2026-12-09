const QUIET_MS = 250;
const LONGEST_WAIT_MS = 3000;

/*
  The strip's columns arrive at different times, and each late one used to
  re-centre the row while it was on screen. The row waits instead (its
  markup starts at data-strip="pending", hidden): once no column has come,
  gone or changed size for a quarter of a second it flips to "revealed" and
  the columns rise in together, staggered by the CSS. While the row carries
  data-waiting (the live watching count has not answered) it holds on, so
  Social lands with its pill instead of widening after the reveal. It never
  waits longer than three seconds, so a query that never lands cannot keep
  the strip hidden.
*/
export function revealOnSettle(row: HTMLElement) {
  if (typeof ResizeObserver === 'undefined') {
    row.dataset.strip = 'revealed';
    return;
  }

  let quiet = 0;

  const reveal = () => {
    window.clearTimeout(quiet);
    window.clearTimeout(longest);
    row.dataset.strip = 'revealed';
    resizeObserver.disconnect();
    columnObserver.disconnect();
  };

  const revealWhenReady = () => {
    if (row.hasAttribute('data-waiting')) return;
    reveal();
  };

  const waitForQuiet = () => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(revealWhenReady, QUIET_MS);
  };

  const resizeObserver = new ResizeObserver(waitForQuiet);

  const observeColumns = () => {
    Array.from(row.children).forEach((column) =>
      resizeObserver.observe(column),
    );
    waitForQuiet();
  };

  const columnObserver = new MutationObserver(observeColumns);
  const longest = window.setTimeout(reveal, LONGEST_WAIT_MS);

  observeColumns();
  columnObserver.observe(row, {
    childList: true,
    attributes: true,
    attributeFilter: ['data-waiting'],
  });

  return () => {
    window.clearTimeout(quiet);
    window.clearTimeout(longest);
    resizeObserver.disconnect();
    columnObserver.disconnect();
  };
}
