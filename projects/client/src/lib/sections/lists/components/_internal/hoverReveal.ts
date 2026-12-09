type HoverRevealParams = {
  getTargets: () => ReadonlyArray<HTMLElement | undefined>;
  onIntent?: () => void;
  onChange: (isRevealed: boolean) => void;
};

const DWELL_MS = 150;
const WARM_DELAY_MS = 40;
const WARM_WINDOW_MS = 400;

const warmth = { openCount: 0, lastHiddenAt: Number.NEGATIVE_INFINITY };

const isWarm = () =>
  warmth.openCount > 0 ||
  performance.now() - warmth.lastHiddenAt < WARM_WINDOW_MS;

const isFocusVisible = (target: EventTarget | null) =>
  target instanceof Element && target.matches(':focus-visible');

export function hoverReveal(node: HTMLElement, params: HoverRevealParams) {
  let current = params;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isPending = false;
  let isRevealed = false;
  let isPointerInside = false;
  let isFocusInside = false;

  const isInTarget = (target: EventTarget | null) =>
    target instanceof Node &&
    current.getTargets().some((element) => element?.contains(target) ?? false);

  const isPopupOpen = () =>
    node.querySelector('[data-popup-state="opened"]') != null;

  const wantsReveal = () =>
    (isPointerInside || isFocusInside) && !isPopupOpen();

  const cancel = () => {
    clearTimeout(timer);
    isPending = false;
  };

  const commit = (next: boolean) => {
    if (next === isRevealed) return;

    isRevealed = next;
    warmth.openCount += next ? 1 : -1;
    if (!next) warmth.lastHiddenAt = performance.now();

    current.onChange(next);
  };

  const sync = () => {
    if (!wantsReveal()) {
      cancel();
      commit(false);
      return;
    }

    if (isRevealed || isPending) return;

    isPending = true;
    current.onIntent?.();
    timer = setTimeout(
      () => {
        isPending = false;
        commit(wantsReveal());
      },
      isWarm() ? WARM_DELAY_MS : DWELL_MS,
    );
  };

  const onPointerOver = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    isPointerInside = isInTarget(event.target);
    sync();
  };

  const onPointerOut = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    isPointerInside = isInTarget(event.relatedTarget);
    sync();
  };

  const onFocusIn = (event: FocusEvent) => {
    isFocusInside = isFocusVisible(event.target);
    sync();
  };

  const onFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget;
    isFocusInside =
      isFocusInside && next instanceof Node && node.contains(next);
    sync();
  };

  const popupObserver = new MutationObserver(sync);

  node.addEventListener('pointerover', onPointerOver);
  node.addEventListener('pointerout', onPointerOut);
  node.addEventListener('focusin', onFocusIn);
  node.addEventListener('focusout', onFocusOut);
  popupObserver.observe(node, {
    subtree: true,
    attributeFilter: ['data-popup-state'],
  });

  return {
    update(next: HoverRevealParams) {
      current = next;
    },
    destroy() {
      cancel();
      commit(false);
      node.removeEventListener('pointerover', onPointerOver);
      node.removeEventListener('pointerout', onPointerOut);
      node.removeEventListener('focusin', onFocusIn);
      node.removeEventListener('focusout', onFocusOut);
      popupObserver.disconnect();
    },
  };
}
