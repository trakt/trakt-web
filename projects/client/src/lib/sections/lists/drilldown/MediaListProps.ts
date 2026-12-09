import type { ListSize } from '$lib/components/lists/section-list/ListSize.ts';
import type { ListDrilldownProps } from '$lib/components/lists/section-list/models/ListDrilldownProps.ts';
import type { SectionListId } from '$lib/components/lists/section-list/models/SectionListId.ts';
import type { FilterParams } from '$lib/requests/models/FilterParams.ts';
import type { Snippet } from 'svelte';
import type { LimitStore } from './LimitStore.ts';
import type { PaginatableStore } from './PaginatableStore.ts';

export type MediaListProps<T, M> = {
  id: SectionListId;
  title?: string;
  type: M;
  item: Snippet<[T]>;
  ctaItem?: Snippet<[T[]]>;
  useList: LimitStore<T, M>;
  actions?: Snippet<[T[], M]>;
  empty?: Snippet;
  metaInfo?: Snippet;
  drilldown?: ListDrilldownProps;
  variant?: 'portrait' | 'landscape';
  titleAction?: Snippet;
  size?: ListSize;
  contentKey?: string;
} & FilterParams;

export type DrilledMediaListProps<T, M> = Omit<
  MediaListProps<T, M>,
  'useList' | 'actions' | 'id' | 'contentKey' | 'ctaItem'
> & {
  id: string;
  ctaItem?: Snippet;
  useList: PaginatableStore<T, M>;
  actions?: Snippet<[]>;
  listActions?: Snippet;
  groupBy?: (item: T) => string;
  groupHeader?: Snippet<[string]>;
};
