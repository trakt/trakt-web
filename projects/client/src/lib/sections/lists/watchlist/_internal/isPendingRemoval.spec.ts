import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { buildOfflineAction } from '$test/beds/offline/buildOfflineAction.ts';
import { describe, expect, it } from 'vitest';
import { isPendingRemoval } from './isPendingRemoval.ts';

const MOVIE = { type: 'movie', entry: { id: 1 } } as unknown as ListItem;
const EPISODE = { type: 'episode', entry: {} } as unknown as ListItem;

const removal = buildOfflineAction({
  endpoint: 'watchlist:remove',
  keys: ['movie:1'],
});
const addition = buildOfflineAction({
  endpoint: 'watchlist:add',
  keys: ['movie:1'],
});

describe('util: isPendingRemoval', () => {
  it('should be false without queued actions', () => {
    expect(isPendingRemoval({ item: MOVIE, actions: [] })).toBe(false);
  });

  it('should be true when a watchlist removal is queued', () => {
    expect(isPendingRemoval({ item: MOVIE, actions: [removal] })).toBe(true);
  });

  it('should be false when a later addition is queued', () => {
    expect(
      isPendingRemoval({ item: MOVIE, actions: [removal, addition] }),
    ).toBe(false);
  });

  it('should ignore removals of other titles', () => {
    const other = buildOfflineAction({
      endpoint: 'watchlist:remove',
      keys: ['movie:2'],
    });

    expect(isPendingRemoval({ item: MOVIE, actions: [other] })).toBe(false);
  });

  it('should ignore removals from other domains', () => {
    const history = buildOfflineAction({
      endpoint: 'history:remove',
      keys: ['movie:1'],
    });

    expect(isPendingRemoval({ item: MOVIE, actions: [history] })).toBe(false);
  });

  it('should be false for items that are not a movie or show', () => {
    expect(isPendingRemoval({ item: EPISODE, actions: [removal] })).toBe(false);
  });
});
