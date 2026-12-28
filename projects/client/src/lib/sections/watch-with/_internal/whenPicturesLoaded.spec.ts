import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { whenPicturesLoaded } from './whenPicturesLoaded.ts';

const picture = ({ width = 0, isVisible = true } = {}) => {
  const image = document.createElement('img');
  Object.defineProperty(image, 'naturalWidth', {
    value: width,
    writable: true,
  });
  image.getClientRects = () => ({ length: isVisible ? 1 : 0 }) as DOMRectList;
  return image;
};

const board = (...pictures: HTMLImageElement[]) => {
  const element = document.createElement('div');
  element.append(...pictures);
  return element;
};

const finishLoading = (image: HTMLImageElement) => {
  Object.assign(image, { naturalWidth: 100 });
  image.dispatchEvent(new Event('load'));
};

const watch = (element: HTMLElement) => {
  const onDone = vi.fn();
  whenPicturesLoaded(element).then(onDone);
  return onDone;
};

describe('util: whenPicturesLoaded', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should not wait without pictures to load', async () => {
    const onDone = watch(board(picture({ width: 100 })));
    await vi.advanceTimersByTimeAsync(0);

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('should wait for the last picture', async () => {
    const [first, last] = [picture(), picture()];
    const onDone = watch(board(first, last));

    finishLoading(first);
    await vi.advanceTimersByTimeAsync(0);
    expect(onDone).not.toHaveBeenCalled();

    finishLoading(last);
    await vi.advanceTimersByTimeAsync(0);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('should not wait for a picture that is not displayed', async () => {
    const onDone = watch(board(picture({ isVisible: false })));
    await vi.advanceTimersByTimeAsync(0);

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('should give up on a picture that never loads', async () => {
    const onDone = watch(board(picture()));
    await vi.advanceTimersByTimeAsync(1000);

    expect(onDone).toHaveBeenCalledOnce();
  });
});
