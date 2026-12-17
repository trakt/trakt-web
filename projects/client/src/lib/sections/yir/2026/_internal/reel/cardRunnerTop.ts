import { SCENE_LEAD } from './SCENE_LEAD.ts';

type CardRunnerTopProps = Readonly<{
  top: number;
  height: number;
  viewport: number;
}>;

const RUNNER_HOLD = 0.4;

export function cardRunnerTop({ top, height, viewport }: CardRunnerTopProps) {
  const lead = viewport * SCENE_LEAD;
  const pinned = Math.max(1, height - viewport);

  return top - lead + RUNNER_HOLD * (lead + pinned);
}
