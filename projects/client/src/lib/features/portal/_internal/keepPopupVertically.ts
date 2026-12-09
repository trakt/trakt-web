import type { PopupPosition } from './models/PopupPlacement.ts';

const VERTICAL_ATTRIBUTE = 'data-popup-vertical';
const VIEWPORT_MARGIN = 8;

type KeepPopupVerticallyProps = {
  node: HTMLElement;
  targetRect: DOMRect;
  position: PopupPosition;
  viewportTop: number;
};

function resetVertical(node: HTMLElement) {
  node.removeAttribute(VERTICAL_ATTRIBUTE);
  node.style.removeProperty('max-height');
  node.style.removeProperty('overflow-y');
}

export function keepPopupVertically({
  node,
  targetRect,
  position,
  viewportTop,
}: KeepPopupVerticallyProps) {
  resetVertical(node);

  if (position !== 'left' && position !== 'right') {
    return;
  }

  const popupRect = node.getBoundingClientRect();
  const visibleHeight = document.documentElement.clientHeight;

  if (popupRect.top >= 0 && popupRect.bottom <= visibleHeight) {
    return;
  }

  const fitsAbove = popupRect.height <= targetRect.bottom - VIEWPORT_MARGIN;
  if (fitsAbove) {
    node.setAttribute(VERTICAL_ATTRIBUTE, 'up');
    node.style.bottom = 'initial';
    node.style.top = `${viewportTop + targetRect.bottom - popupRect.height}px`;
    return;
  }

  node.setAttribute(VERTICAL_ATTRIBUTE, 'clamped');
  node.style.maxHeight = `${visibleHeight - VIEWPORT_MARGIN * 2}px`;
  node.style.overflowY = 'auto';
  node.style.bottom = 'initial';
  node.style.top = `${viewportTop + VIEWPORT_MARGIN}px`;
}
