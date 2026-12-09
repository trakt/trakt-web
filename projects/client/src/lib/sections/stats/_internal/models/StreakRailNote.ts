export type StreakRailNote =
  | { readonly type: 'record-at-risk' }
  | { readonly type: 'at-risk' }
  | { readonly type: 'live' }
  | {
      readonly type: 'milestone';
      readonly days: number;
      readonly milestone: number;
    }
  | {
      readonly type: 'near-best';
      readonly days: number;
      readonly best: number;
      readonly bestEndDate: Date | null;
    }
  | { readonly type: 'record'; readonly startDate: Date | null }
  | { readonly type: 'kept' }
  | { readonly type: 'idle'; readonly best: number };
