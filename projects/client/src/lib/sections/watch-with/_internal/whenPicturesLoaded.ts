import { time } from '$lib/utils/timing/time.ts';

const PATIENCE = time.seconds(1);

const isPending = (image: HTMLImageElement) =>
  image.getClientRects().length > 0 && image.naturalWidth === 0;

export function whenPicturesLoaded(element: HTMLElement): Promise<void> {
  const hasPending = () => [...element.querySelectorAll('img')].some(isPending);

  if (!hasPending()) return Promise.resolve();

  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      element.removeEventListener('load', check, true);
      resolve();
    };
    const check = () => {
      if (!hasPending()) finish();
    };
    const timer = setTimeout(finish, PATIENCE);

    element.addEventListener('load', check, true);
  });
}
