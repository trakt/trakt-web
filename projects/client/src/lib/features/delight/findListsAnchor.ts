export function findListsAnchor(): DOMRect | null {
  const rects = [
    ...document.querySelectorAll('[data-delight-anchor="lists"]'),
  ].map((element) => element.getBoundingClientRect());

  return rects.find(({ width, height }) => width > 0 && height > 0) ?? null;
}
