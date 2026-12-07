import type { Snippet } from 'svelte';
import type { ReorderableItem } from './ReorderableItem.ts';

export type ReorderDrawerProps<T extends ReorderableItem> = {
  title: string;
  metaInfo?: string;
  items: T[];
  isLoading: boolean;
  onClose: () => void;
  onApply: (items: T[]) => Promise<boolean>;
  onApplied?: () => Promise<void> | void;
  posterAlt?: (item: T) => string;
  hasPosters?: boolean;
  isReorderable?: boolean;
  /** Changes made outside the order (e.g. row actions) that also enable Apply. */
  hasPendingChanges?: boolean;
  rowActions?: Snippet<[T]>;
  /** Adds a reset button that restores `defaultOrder` and calls `onReset`. */
  reset?: {
    defaultOrder?: ReadonlyArray<string>;
    /** Caller state (e.g. row actions) differs from its default. */
    isCustomized: boolean;
    onReset: () => void;
  };
};
