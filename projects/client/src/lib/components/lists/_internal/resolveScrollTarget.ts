import type { PaginatedListProps } from '../models/PaginatedListProps.ts';

type ResolveScrollTargetProps = {
  target: NonNullable<PaginatedListProps<{ key: string }, string>['target']>;
  element: HTMLElement | Nil;
};

const SCROLLING_OVERFLOW = /auto|scroll/;

function findScroller(element: HTMLElement | Nil): HTMLElement | Nil {
  if (!element) return null;

  const isScroller = SCROLLING_OVERFLOW.test(
    getComputedStyle(element).overflowY,
  );

  return isScroller ? element : findScroller(element.parentElement);
}

export function resolveScrollTarget({
  target,
  element,
}: ResolveScrollTargetProps): HTMLElement | Nil {
  if (target === 'parent') return element?.parentElement;
  if (target === 'scroller') return findScroller(element?.parentElement);

  return null;
}
