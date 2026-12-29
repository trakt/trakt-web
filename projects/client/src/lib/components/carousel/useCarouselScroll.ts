import { coalescePerFrame } from '$lib/utils/timing/coalescePerFrame.ts';
import { BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { scrollSign } from './_internal/scrollSign.ts';

type ScrollState = {
  readonly scrollLeft: number;
  readonly scrollWidth: number;
  readonly clientWidth: number;
};

const INITIAL_SCROLL_STATE: ScrollState = {
  scrollLeft: 0,
  scrollWidth: 0,
  clientWidth: 0,
};

// RTL browsers report scrollLeft as <= 0 (0 at the inline start, growing
// negative toward the end). Normalizing on the absolute value keeps the
// scroll-affordance math direction-agnostic.
const distanceFromStart = ({ scrollLeft }: ScrollState) => Math.abs(scrollLeft);
const distanceFromEnd = ({
  scrollLeft,
  scrollWidth,
  clientWidth,
}: ScrollState) => scrollWidth - clientWidth - Math.abs(scrollLeft);

export function useCarouselScroll() {
  const scrollState$ = new BehaviorSubject<ScrollState>(INITIAL_SCROLL_STATE);

  const canScrollToStart = scrollState$.pipe(
    map((state) => distanceFromStart(state) > 0),
    distinctUntilChanged(),
  );

  const canScrollToEnd = scrollState$.pipe(
    map((state) => distanceFromEnd(state) > 1),
    distinctUntilChanged(),
  );

  let listElement: HTMLUListElement | null = null;

  const scroll = (target: 'start' | 'end') => {
    if (!listElement) return;
    const sign = scrollSign({
      target,
      isRtl: getComputedStyle(listElement).direction === 'rtl',
    });
    listElement.scrollBy({
      left: sign * listElement.clientWidth,
      behavior: 'smooth',
    });
  };

  const scrollObserver = (node: HTMLUListElement) => {
    listElement = node;

    const emitState = () => {
      scrollState$.next({
        scrollLeft: node.scrollLeft,
        scrollWidth: node.scrollWidth,
        clientWidth: node.clientWidth,
      });
    };

    const { schedule, cancel } = coalescePerFrame(emitState);

    emitState();
    node.addEventListener('scroll', schedule, { passive: true });

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(node);

    return {
      destroy() {
        cancel();
        node.removeEventListener('scroll', schedule);
        resizeObserver.disconnect();
        scrollState$.complete();
        listElement = null;
      },
    };
  };

  return {
    canScrollToStart,
    canScrollToEnd,
    scrollState: scrollState$.asObservable(),
    scrollObserver,
    scroll,
  };
}
