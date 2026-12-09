import { bodyPortal } from '$lib/features/portal/_internal/bodyPortal.ts';
import { onMount } from 'svelte';
import { alignPopupContainer } from './alignPopupContainer.ts';
import { getTargetArea } from './getTargetArea.ts';
import type { PopupPlacement } from './models/PopupPlacement.ts';
import { positionAroundTarget } from './positionAroundTarget.ts';
import { resetPositionAttributes } from './resetPositionAttributes.ts';

export function openPopupContainer(
  node: HTMLElement,
  targetNode: HTMLElement,
  placement: PopupPlacement,
) {
  function moveNodeToBody() {
    const targetRect = targetNode.getBoundingClientRect();

    requestAnimationFrame(() => {
      const target = { node, targetRect, targetNode, placement };
      bodyPortal(target);
      alignPopupContainer(target);
    });
  }

  onMount(moveNodeToBody);

  let realignFrame: number | null = null;

  const realign = () => {
    realignFrame = null;
    const targetRect = targetNode.getBoundingClientRect();
    alignPopupContainer({ node, targetRect, targetNode, placement });
  };

  let scrollFrame: number | null = null;

  const followTarget = () => {
    scrollFrame = null;
    const targetRect = targetNode.getBoundingClientRect();
    const { viewport } = getTargetArea();
    positionAroundTarget(node, { targetRect, targetNode, placement, viewport });
    alignPopupContainer({ node, targetRect, targetNode, placement });
  };

  const onScroll = () => {
    if (scrollFrame != null) {
      return;
    }

    scrollFrame = requestAnimationFrame(followTarget);
  };

  globalThis.addEventListener('scroll', onScroll, { passive: true });

  const observer = new MutationObserver(() => {
    if (realignFrame != null) {
      return;
    }

    realignFrame = requestAnimationFrame(realign);
  });

  observer.observe(node, {
    subtree: true,
    childList: true,
  });

  return {
    destroy() {
      if (realignFrame != null) {
        cancelAnimationFrame(realignFrame);
      }

      if (scrollFrame != null) {
        cancelAnimationFrame(scrollFrame);
      }

      globalThis.removeEventListener('scroll', onScroll);
      resetPositionAttributes(targetNode);
      observer.disconnect();
    },
  };
}
