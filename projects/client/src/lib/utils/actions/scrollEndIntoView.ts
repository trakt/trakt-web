function findScrollContainer(node: HTMLElement) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent;
  }

  return null;
}

function scrollToEnd(node: HTMLElement) {
  const container = findScrollContainer(node);

  if (container) {
    container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
    return;
  }

  node.scrollIntoView({ block: 'end', behavior: 'instant' });
}

export function scrollEndIntoView(node: HTMLElement, _newestKey?: string) {
  const frame = { id: requestAnimationFrame(() => scrollToEnd(node)) };

  return {
    update: () => {
      cancelAnimationFrame(frame.id);
      frame.id = requestAnimationFrame(() => scrollToEnd(node));
    },
    destroy: () => cancelAnimationFrame(frame.id),
  };
}
