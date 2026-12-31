import type { Milestone } from './Milestone.ts';
import type { Rewatch } from './Rewatch.ts';
import type { SavedWatch } from './SavedWatch.ts';

export type DelightBar =
  | ({ type: 'rewatch' } & Rewatch)
  | { type: 'milestone'; milestone: Milestone; watch: SavedWatch };
