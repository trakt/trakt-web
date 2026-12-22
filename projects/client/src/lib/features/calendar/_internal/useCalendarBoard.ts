import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  type Observable,
} from 'rxjs';
import { onDestroy } from 'svelte';
import { useCalendarPeriod } from '../context/useCalendarPeriod.ts';
import type { CalendarChunk } from '../models/CalendarChunk.ts';
import type { CalendarPeriodOptions } from '../models/CalendarPeriodOptions.ts';
import { createCalendarChunkRegistry } from './createCalendarChunkRegistry.ts';
import { settleNavigation } from './settleNavigation.ts';
import { toCalendarPeriods } from './toCalendarPeriods.ts';
import { toChunkStateKey } from './toChunkStateKey.ts';
import { toLoadDirection } from './toLoadDirection.ts';

type UseCalendarBoardParams = CalendarPeriodOptions & {
  emptyWeekLimit: number;
  fingerprint: Observable<string>;
  findEarlierDate?: (before: Date) => Promise<Date | Nil>;
};

const toAnchorKey = (chunks: ReadonlyArray<CalendarChunk>) =>
  chunks.find((chunk) => chunk.isAnchor)?.key;

export function useCalendarBoard<T>({
  emptyWeekLimit,
  findEarlierDate,
  ...options
}: UseCalendarBoardParams) {
  const { order = 'chronological', fingerprint } = options;
  const period = useCalendarPeriod(options);
  const registry = createCalendarChunkRegistry<T>();
  const knownEmpty = new BehaviorSubject<ReadonlySet<string>>(new Set());

  const settledAnchor = period.chunks.pipe(
    map(toAnchorKey),
    distinctUntilChanged(),
    settleNavigation(),
  );

  const settledChunks = combineLatest([period.chunks, settledAnchor]).pipe(
    filter(([chunks, anchor]) => toAnchorKey(chunks) === anchor),
    map(([chunks]) => chunks),
  );

  const sources = combineLatest([settledChunks, fingerprint, knownEmpty]).pipe(
    map(([chunks, prefix, empty]) =>
      chunks
        .map((chunk) => ({
          key: toChunkStateKey({ prefix, chunk }),
          chunk,
        }))
        .filter((source) => !empty.has(source.key)),
    ),
  );

  const board = new BehaviorSubject(
    toCalendarPeriods<T>({
      chunks: [],
      states: undefined,
      keyPrefix: '',
      order,
    }),
  );

  const currentPrefix = new BehaviorSubject('');

  const subscription = combineLatest([
    period.chunks,
    registry.states,
    fingerprint,
    knownEmpty,
  ])
    .pipe(
      map(([chunks, states, keyPrefix, empty]) =>
        toCalendarPeriods({
          chunks,
          states,
          keyPrefix,
          order,
          knownEmpty: empty,
        }),
      ),
    )
    .subscribe(board);
  const prefixSubscription = fingerprint.subscribe(currentPrefix);
  onDestroy(() => {
    subscription.unsubscribe();
    prefixSubscription.unsubscribe();
  });

  let isProbing = false;
  let exhaustedEdge: string | null = null;

  const skipToEarlierDate = async (
    find: NonNullable<typeof findEarlierDate>,
  ) => {
    const edge = period.earliestChunk();
    if (!edge || isProbing) return;

    const prefix = currentPrefix.value;
    const edgeKey = toChunkStateKey({ prefix, chunk: edge });
    if (edgeKey === exhaustedEdge) return;

    isProbing = true;
    const probe = await find(edge.start).then(
      (date) => ({ date }),
      () => null,
    );
    isProbing = false;

    const isStale =
      prefix !== currentPrefix.value ||
      period.earliestChunk()?.key !== edge.key;
    if (!probe || isStale) return;

    const { date } = probe;
    if (!date) {
      exhaustedEdge = edgeKey;
      return;
    }

    const skipped = period
      .previewEarlierUntil(date)
      .filter((chunk) => chunk.start > date)
      .map((chunk) => toChunkStateKey({ prefix, chunk }));

    knownEmpty.next(new Set([...knownEmpty.value, ...skipped]));
    period.loadEarlierUntil(date);
  };

  const loadMore = () => {
    if (board.value.emptyBelow < emptyWeekLimit) {
      period.loadMore();
      return;
    }

    if (!findEarlierDate) return;
    if (toLoadDirection(order, 'more') !== 'earlier') return;

    void skipToEarlierDate(findEarlierDate);
  };

  const loadPrevious = () =>
    board.value.emptyAbove < emptyWeekLimit && period.loadPrevious();

  return {
    ...period,
    board,
    sources,
    register: registry.register,
    loadMore,
    loadPrevious,
  };
}
