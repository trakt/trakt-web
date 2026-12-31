import type { Milestone } from '../models/Milestone.ts';

const EARLY_MILESTONES = [100, 500];
const MILESTONE_STEP = 1000;

type FindMilestoneProps = {
  type: Milestone['type'];
  before: number;
  after: number;
};

export function findMilestone({
  type,
  before,
  after,
}: FindMilestoneProps): Milestone | null {
  const latestStep = Math.floor(after / MILESTONE_STEP) * MILESTONE_STEP;
  const count = [latestStep, ...EARLY_MILESTONES.toReversed()].find(
    (step) => step > 0 && before < step && after >= step,
  );

  return count ? { type, count } : null;
}
