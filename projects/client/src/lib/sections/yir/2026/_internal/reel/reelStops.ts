import { MONTH_TIMING } from './MONTH_TIMING.ts';
import { PINNED_SHARE } from './PINNED_SHARE.ts';

type ReelScene = Readonly<{ id: string; top: number; height: number }>;

type ReelStopsProps = Readonly<{
  scenes: ReadonlyArray<ReelScene>;
  viewport: number;
  scrollable: number;
  monthCount: number;
  isReduced: boolean;
}>;

function pinnedOf(scene: ReelScene, viewport: number) {
  return Math.max(1, scene.height - viewport);
}

function monthStops(scene: ReelScene, viewport: number, count: number) {
  const pinned = pinnedOf(scene, viewport);

  return Array.from({ length: count }, (_, month) => {
    const progress =
      MONTH_TIMING.hold + (MONTH_TIMING.span * (month + 0.5)) / count;
    return scene.top + progress * pinned;
  });
}

function sceneStops({
  scene,
  viewport,
  scrollable,
  monthCount,
}: Omit<ReelStopsProps, 'scenes' | 'isReduced'> & { scene: ReelScene }) {
  if (scene.id === 'title') return [0];
  if (scene.id === 'card') return [scrollable];
  if (scene.id === 'monthly') return monthStops(scene, viewport, monthCount);

  return [scene.top + PINNED_SHARE * pinnedOf(scene, viewport)];
}

export function reelStops({
  scenes,
  viewport,
  scrollable,
  monthCount,
  isReduced,
}: ReelStopsProps): ReadonlyArray<number> {
  const stops = isReduced
    ? scenes.map((scene) => scene.top)
    : scenes.flatMap((scene) =>
        sceneStops({ scene, viewport, scrollable, monthCount }),
      );

  const clamped = stops.map((stop) =>
    Math.round(Math.min(scrollable, Math.max(0, stop))),
  );

  return [...new Set(clamped)].toSorted((a, b) => a - b);
}
