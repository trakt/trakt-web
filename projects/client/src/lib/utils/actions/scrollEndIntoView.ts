function findScrollContainer(node: HTMLElement) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent;
  }

  return null;
}

export function scrollEndIntoView(node: HTMLElement) {
  const frameId = requestAnimationFrame(() => {
    const container = findScrollContainer(node);

    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'instant' });
      return;
    }

    node.scrollIntoView({ block: 'end', behavior: 'instant' });
  });

  return {
    destroy: () => cancelAnimationFrame(frameId),
  };
}
