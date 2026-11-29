import type { WatchlistButtonIntl } from '$lib/components/buttons/watchlist/WatchlistButtonIntl.ts';
import type { MediaStoreProps } from '$lib/models/MediaStoreProps.ts';

export type WatchlistActionProps = {
  style?: 'action' | 'normal' | 'dropdown-item';
  size?: 'small' | 'normal';
  title: string;
  i18n?: WatchlistButtonIntl;
  onAdd?: () => void;
} & MediaStoreProps;
