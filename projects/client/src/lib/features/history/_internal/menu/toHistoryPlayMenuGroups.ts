import type { HistoryPlayMenuItemId } from './HistoryPlayMenuItemId.ts';

type ToHistoryPlayMenuGroupsProps = {
  playCount: number;
  isLive: boolean;
  inlineItems?: ReadonlyArray<HistoryPlayMenuItemId>;
};

const SINGLE_PLAY_ONLY: ReadonlyArray<HistoryPlayMenuItemId> = [
  'note',
  'comment',
  'list',
  'change-date',
];

const GROUPS: ReadonlyArray<ReadonlyArray<HistoryPlayMenuItemId>> = [
  ['share', 'note'],
  ['comment', 'list', 'watchlist'],
  ['change-date'],
  ['remove'],
];

export function toHistoryPlayMenuGroups({
  playCount,
  isLive,
  inlineItems = [],
}: ToHistoryPlayMenuGroupsProps): ReadonlyArray<
  ReadonlyArray<HistoryPlayMenuItemId>
> {
  const isStack = playCount > 1;

  return GROUPS.map((group) =>
    group.filter((id) => {
      if (inlineItems.includes(id)) return false;
      if (id === 'remove') return !isLive;

      return !(isStack && SINGLE_PLAY_ONLY.includes(id));
    }),
  ).filter((group) => group.length > 0);
}
