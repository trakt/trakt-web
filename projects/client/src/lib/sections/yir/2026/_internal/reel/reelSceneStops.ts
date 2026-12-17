import { MONTH_TIMING } from './MONTH_TIMING.ts';
import { PINNED_SHARE } from './PINNED_SHARE.ts';
import { fullyPlayedTop } from './fullyPlayedTop.ts';

type ReelScene = Readonly<{ id: string; top: number; height: number }>;

type ReelSceneStopsProps = Readonly<{
  scenes: ReadonlyArray<ReelScene>;
  viewport: number;
  scrollable: number;
  isReduced: boolean;
  isTouch: boolean;
}>;

function lastMonthTop(scene: ReelScene, viewport: number, isTouch: boolean) {
  const pinned = Math.max(1, scene.height - viewport);
  const share = isTouch ? 1 : MONTH_TIMING.hold + MONTH_TIMING.span;
  return scene.top + share * pinned;
}

function sceneStop({
  scene,
  viewport,
  scrollable,
  isTouch,
}: Omit<ReelSceneStopsProps, 'scenes' | 'isReduced'> & { scene: ReelScene }) {
  if (scene.id === 'title') return 0;
  if (scene.id === 'card') return scrollable;
  if (scene.id === 'monthly') return lastMonthTop(scene, viewport, isTouch);

  return fullyPlayedTop({
    ...scene,
    viewport,
    pinnedShare: isTouch ? 1 : PINNED_SHARE,
  });
}

export function reelSceneStops({
  scenes,
  viewport,
  scrollable,
  isReduced,
  isTouch,
}: ReelSceneStopsProps): ReadonlyArray<number> {
  return scenes.map((scene) => {
    const stop = isReduced
      ? scene.top
      : sceneStop({ scene, viewport, scrollable, isTouch });
    return Math.round(Math.min(scrollable, Math.max(0, stop)));
  });
}
