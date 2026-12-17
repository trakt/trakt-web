import { NOOP_FN } from '$lib/utils/constants.ts';
import { whenIdle } from '../whenIdle.ts';
import { loadShareImageFileOnce } from '$lib/features/share/loadShareImageFileOnce.ts';

type WarmShareImageFilesProps = {
  sources: ReadonlyArray<{ url: string; fileName: string }>;
  fetch: typeof globalThis.fetch;
};

export function warmShareImageFiles({
  sources,
  fetch,
}: WarmShareImageFilesProps): () => void {
  let isCancelled = false;
  let cancelPending: () => void = NOOP_FN;

  const next = (index: number) => {
    const source = sources.at(index);
    if (isCancelled || !source) return;

    cancelPending = whenIdle(async () => {
      if (isCancelled) return;
      await loadShareImageFileOnce({ ...source, fetch }).catch(NOOP_FN);
      next(index + 1);
    });
  };

  next(0);

  return () => {
    isCancelled = true;
    cancelPending();
  };
}
