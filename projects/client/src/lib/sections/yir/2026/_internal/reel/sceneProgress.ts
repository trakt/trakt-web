import { clamp } from '$lib/utils/number/clamp.ts';
import { PINNED_SHARE } from './PINNED_SHARE.ts';
import { SCENE_LEAD } from './SCENE_LEAD.ts';

type SceneProgressProps = {
  scrollTop: number;
  sceneTop: number;
  sceneHeight: number;
  viewportHeight: number;
  isPinnedOnly?: boolean;
  pinnedShare?: number;
};

export function sceneProgress({
  scrollTop,
  sceneTop,
  sceneHeight,
  viewportHeight,
  isPinnedOnly = false,
  pinnedShare = PINNED_SHARE,
}: SceneProgressProps): number {
  const pinned = Math.max(1, sceneHeight - viewportHeight);
  const scrolled = scrollTop - sceneTop;

  if (isPinnedOnly) return clamp({ value: scrolled / pinned, min: 0, max: 1 });

  const lead = viewportHeight * SCENE_LEAD;
  return clamp({
    value: (scrolled + lead) / (lead + pinned * pinnedShare),
    min: 0,
    max: 1,
  });
}
