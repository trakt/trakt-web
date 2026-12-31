import { NOOP_FN } from '$lib/utils/constants.ts';

const DRAWER = '.trakt-drawer';

export function whenUncovered(callback: () => void): () => void {
  if (!document.querySelector(DRAWER)) {
    callback();
    return NOOP_FN;
  }

  const observer = new MutationObserver(() => {
    if (document.querySelector(DRAWER)) return;
    observer.disconnect();
    callback();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  return () => observer.disconnect();
}
