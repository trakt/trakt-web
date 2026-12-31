import type { ActionStyle } from '$lib/components/buttons/ActionStyle.ts';
import type { WatchlistButtonIntl } from '$lib/components/buttons/watchlist/WatchlistButtonIntl.ts';

import type { Snippet } from 'svelte';

export type WatchlistButtonProps = {
  i18n?: WatchlistButtonIntl;
  title: string;
  isWatchlistUpdating: boolean;
  isWatchlisted: boolean;
  isQueued?: boolean;
  type: ActionStyle;
  size: 'small' | 'normal';
  onAdd: () => void;
  celebration?: Snippet;
  onRemove: (event: MouseEvent) => void;
} & Omit<ButtonProps, 'children' | 'onclick' | 'label' | 'value' | 'type'>;
