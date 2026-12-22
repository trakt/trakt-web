import { getStartOfWeek } from '$lib/utils/date/getStartOfWeek.ts';
import { addDays } from 'date-fns/addDays';
import { subYears } from 'date-fns/subYears';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CalendarContext } from '../context/CalendarContext.ts';
import type { CalendarChunk } from '../models/CalendarChunk.ts';
import { useCalendarBoard } from './useCalendarBoard.ts';

const { context } = vi.hoisted(() => ({
  context: { current: null as unknown },
}));

vi.mock('../context/getCalendarContext.ts', () => ({
  getCalendarContext: () => context.current,
}));
vi.mock('$lib/features/analytics/useTrack.ts', () => ({
  useTrack: () => ({ track: vi.fn() }),
}));
vi.mock('$lib/features/i18n/index.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getLocale: () => 'en',
}));
vi.mock('svelte', async (importOriginal) => ({
  ...(await importOriginal<typeof import('svelte')>()),
  onDestroy: vi.fn(),
}));

const ANCHOR = getStartOfWeek(new Date(2026, 5, 3), 'en');
const EMPTY_WEEK_LIMIT = 8;

type Board = ReturnType<typeof useCalendarBoard<never>>;

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const toEmptyResult = (chunk: CalendarChunk) => ({
  isLoading: of(false),
  hasUpstreamItems: of(false),
  calendar: of(
    Array.from({ length: chunk.days }, (_, index) => ({
      date: addDays(chunk.start, index),
      items: [],
    })),
  ),
});

const createBoard = (
  findEarlierDate?: (before: Date) => Promise<Date | Nil>,
) => {
  const ctx: CalendarContext = {
    range: new BehaviorSubject({ anchor: ANCHOR, earlier: 0, later: 0 }),
    activeDate: new BehaviorSubject(ANCHOR),
    visibleDate: new BehaviorSubject<Date | null>(null),
  };
  context.current = ctx;

  const fingerprint = new BehaviorSubject('history');
  const board = useCalendarBoard<never>({
    order: 'reverse-chronological',
    weeksPerStep: 4,
    upperBound: ANCHOR,
    emptyWeekLimit: EMPTY_WEEK_LIMIT,
    findEarlierDate,
    fingerprint,
  });

  return { board, fingerprint };
};

const registered = new WeakMap<Board, Set<string>>();

const loadSources = async (board: Board) => {
  const done = registered.get(board) ?? new Set<string>();
  registered.set(board, done);

  const sources = await firstValueFrom(board.sources);
  sources
    .filter((source) => !done.has(source.key))
    .forEach((source) => {
      done.add(source.key);
      board.register(source.key, toEmptyResult(source.chunk));
    });

  await flush();
  await flush();
};

const scrollUntilProbe = async (
  board: Board,
  findEarlierDate: ReturnType<typeof vi.fn>,
) => {
  await loadSources(board);

  for (let step = 0; step < 10 && !findEarlierDate.mock.calls.length; step++) {
    board.loadMore();
    await loadSources(board);
  }
};

const sourceStarts = async (board: Board) =>
  (await firstValueFrom(board.sources)).map((source) => source.chunk.start);

describe('store: useCalendarBoard', () => {
  describe('findEarlierDate', () => {
    it('should probe only after the empty week limit is reached', async () => {
      const findEarlierDate = vi.fn().mockResolvedValue(null);
      const { board } = createBoard(findEarlierDate);

      await scrollUntilProbe(board, findEarlierDate);

      expect(findEarlierDate).toHaveBeenCalledOnce();
      expect(board.board.value.emptyBelow).toBeGreaterThanOrEqual(
        EMPTY_WEEK_LIMIT,
      );
      expect(findEarlierDate.mock.calls.at(0)?.at(0)).toEqual(
        board.earliestChunk()?.start,
      );
    });

    it('should jump to the earlier play without loading the gap', async () => {
      const earlierPlay = subYears(ANCHOR, 2);
      const probe = Promise.withResolvers<Date | null>();
      const findEarlierDate = vi.fn().mockReturnValue(probe.promise);
      const { board } = createBoard(findEarlierDate);

      await scrollUntilProbe(board, findEarlierDate);
      const before = await sourceStarts(board);
      probe.resolve(earlierPlay);
      await flush();

      const earliest = board.earliestChunk();
      const after = await sourceStarts(board);
      const added = after.filter(
        (start) => !before.some((date) => date.getTime() === start.getTime()),
      );

      expect(earliest?.start.getTime()).toBeLessThanOrEqual(
        earlierPlay.getTime(),
      );
      expect(added).toEqual([earliest?.start]);
    });

    it('should stop probing once no earlier play exists', async () => {
      const findEarlierDate = vi.fn().mockResolvedValue(null);
      const { board } = createBoard(findEarlierDate);

      await scrollUntilProbe(board, findEarlierDate);
      const edge = board.earliestChunk();
      await flush();
      board.loadMore();
      board.loadMore();
      await flush();

      expect(findEarlierDate).toHaveBeenCalledOnce();
      expect(board.earliestChunk()?.key).toEqual(edge?.key);
    });

    it('should retry the probe after it fails', async () => {
      const earlierPlay = subYears(ANCHOR, 1);
      const findEarlierDate = vi
        .fn()
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValue(earlierPlay);
      const { board } = createBoard(findEarlierDate);

      await scrollUntilProbe(board, findEarlierDate);
      await flush();
      board.loadMore();
      await flush();

      expect(findEarlierDate).toHaveBeenCalledTimes(2);
      expect(board.earliestChunk()?.start.getTime()).toBeLessThanOrEqual(
        earlierPlay.getTime(),
      );
    });

    it('should ignore a probe that resolves after the filters changed', async () => {
      const probe = Promise.withResolvers<Date | null>();
      const findEarlierDate = vi.fn().mockReturnValue(probe.promise);
      const earlierPlay = subYears(ANCHOR, 2);
      const { board, fingerprint } = createBoard(findEarlierDate);

      await scrollUntilProbe(board, findEarlierDate);
      fingerprint.next('history:filtered');
      probe.resolve(earlierPlay);
      await flush();

      expect(board.earliestChunk()?.start.getTime()).toBeGreaterThan(
        earlierPlay.getTime(),
      );
    });
  });

  describe('navigation', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    const trackLoads = (board: Board) => {
      const loaded = new Set<string>();
      board.sources.subscribe((sources) =>
        sources.forEach(({ key }) => loaded.add(key)),
      );
      return loaded;
    };

    it('should load a single step without waiting', () => {
      const { board } = createBoard();
      const loaded = trackLoads(board);
      vi.advanceTimersByTime(300);

      board.previous();

      expect(loaded.size).toBe(2);
    });

    it('should skip the weeks passed over by a rapid run', () => {
      const { board } = createBoard();
      const loaded = trackLoads(board);
      vi.advanceTimersByTime(300);

      Array.from({ length: 52 }).forEach(() => {
        board.previous();
        vi.advanceTimersByTime(10);
      });
      expect(loaded.size).toBe(2);

      vi.advanceTimersByTime(300);
      expect(loaded.size).toBe(3);
      expect([...loaded].at(-1)).toContain(board.earliestChunk()?.key);
    });

    it('should load more weeks without waiting', () => {
      const { board } = createBoard();
      const loaded = trackLoads(board);

      board.loadMore();
      board.loadMore();

      expect(loaded.size).toBe(3);
    });
  });
});
