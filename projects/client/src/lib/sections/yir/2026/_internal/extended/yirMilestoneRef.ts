import type { YirMilestone } from './YirMilestone.ts';
import type { YirTitleRef } from './YirTitleRef.ts';

export function yirMilestoneRef({ kind, id }: YirMilestone): YirTitleRef {
  return { type: kind === 'movie' ? 'movie' : 'show', id };
}
